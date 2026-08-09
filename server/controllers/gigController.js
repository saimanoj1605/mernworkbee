const Gig = require("../models/Gig");
const Application = require("../models/Application");
const StudentProfile = require("../models/StudentProfile");
const BusinessProfile = require("../models/BusinessProfile");

const normalizeArray = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  return String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

exports.getAllGigs = async (req, res) => {
  try {
    const { search, location, city } = req.query;
    const filter = { status: "open" };

    if (search) {
      filter.title = { $regex: search, $options: "i" };
    }

    if (city) {
      filter.city = { $regex: city, $options: "i" };
    }

    if (location) {
      filter.$or = [
        { location: { $regex: location, $options: "i" } },
        { city: { $regex: location, $options: "i" } },
      ];
    }

    const gigs = await Gig.find(filter)
      .populate({ path: "business", select: "name role" })
      .sort({ createdAt: -1 });

    const businessIds = gigs.map((g) => g.business?._id).filter(Boolean);
    const profiles = await BusinessProfile.find({ user: { $in: businessIds } });
    const profileMap = Object.fromEntries(
      profiles.map((p) => [p.user.toString(), p])
    );

    const data = gigs.map((gig) => {
      const obj = gig.toObject();
      const bid = obj.business?._id?.toString();
      if (bid && profileMap[bid]) {
        obj.businessProfile = {
          businessName: profileMap[bid].businessName,
          businessType: profileMap[bid].businessType,
          city: profileMap[bid].city,
        };
      }
      return obj;
    });

    return res.json({ success: true, message: "Open gigs loaded", data });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to load gigs" });
  }
};

exports.getGigById = async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id).populate({
      path: "business",
      select: "name role email",
    });

    if (!gig) {
      return res.status(404).json({ success: false, message: "Gig not found" });
    }

    const obj = gig.toObject();
    const profile = await BusinessProfile.findOne({ user: gig.business._id });
    if (profile) {
      obj.businessProfile = {
        businessName: profile.businessName,
        businessType: profile.businessType,
        description: profile.description,
        city: profile.city,
        phone: profile.phone,
      };
    }

    let myApplication = null;
    if (req.user && req.user.role === "student") {
      myApplication = await Application.findOne({
        gig: gig._id,
        student: req.user._id,
      });
    }

    return res.json({
      success: true,
      message: "Gig loaded",
      data: { ...obj, myApplication },
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid gig ID" });
    }
    return res.status(500).json({ success: false, message: "Unable to load gig" });
  }
};

exports.getMyGigs = async (req, res) => {
  try {
    if (req.user.role !== "business") {
      return res.status(403).json({ success: false, message: "Only businesses can view their gigs" });
    }

    const gigs = await Gig.find({ business: req.user._id }).sort({ createdAt: -1 });
    return res.json({ success: true, message: "Business gigs loaded", data: gigs });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to load business gigs" });
  }
};

exports.createGig = async (req, res) => {
  try {
    if (req.user.role !== "business") {
      return res.status(403).json({ success: false, message: "Only businesses can create gigs" });
    }

    const { title, description, location, city, salary, date, requiredSkills, availability } = req.body;

    if (!title || !description || !location || !city || salary === undefined || !date) {
      return res.status(400).json({ success: false, message: "Please complete all required gig fields" });
    }

    const parsedSalary = Number(salary);
    const gigDate = new Date(date);
    if (Number.isNaN(parsedSalary) || parsedSalary <= 0) {
      return res.status(400).json({ success: false, message: "Salary must be a positive number" });
    }
    if (Number.isNaN(gigDate.getTime())) {
      return res.status(400).json({ success: false, message: "Provide a valid date" });
    }

    const skills = normalizeArray(requiredSkills);
    const avail = normalizeArray(availability);

    if (skills.length === 0) {
      return res.status(400).json({ success: false, message: "At least one required skill is needed" });
    }

    if (avail.length === 0) {
      return res.status(400).json({ success: false, message: "Select at least one availability slot" });
    }

    const gig = await Gig.create({
      business: req.user._id,
      title: title.trim(),
      description: description.trim(),
      location: location.trim(),
      city: city.trim(),
      salary: parsedSalary,
      date: gigDate,
      requiredSkills: skills,
      availability: avail,
    });

    return res.status(201).json({ success: true, message: "Gig created", data: gig });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to create gig" });
  }
};

exports.updateGig = async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) {
      return res.status(404).json({ success: false, message: "Gig not found" });
    }

    if (gig.business.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "You can only edit your own gigs" });
    }

    if (gig.status === "completed" || gig.status === "cancelled") {
      return res.status(400).json({ success: false, message: "Cannot edit a completed or cancelled gig" });
    }

    const { title, description, location, city, salary, date, requiredSkills, availability } = req.body;

    if (salary !== undefined && (Number.isNaN(Number(salary)) || Number(salary) <= 0)) {
      return res.status(400).json({ success: false, message: "Salary must be a valid positive number" });
    }

    if (title) gig.title = title.trim();
    if (description) gig.description = description.trim();
    if (location) gig.location = location.trim();
    if (city) gig.city = city.trim();
    if (salary !== undefined) gig.salary = Number(salary);
    if (date) {
      const gigDate = new Date(date);
      if (Number.isNaN(gigDate.getTime())) {
        return res.status(400).json({ success: false, message: "Provide a valid date" });
      }
      gig.date = gigDate;
    }
    if (requiredSkills) gig.requiredSkills = normalizeArray(requiredSkills);
    if (availability) gig.availability = normalizeArray(availability);

    await gig.save();

    return res.json({ success: true, message: "Gig updated", data: gig });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to update gig" });
  }
};

exports.deleteGig = async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) {
      return res.status(404).json({ success: false, message: "Gig not found" });
    }

    if (gig.business.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "You can only delete your own gigs" });
    }

    await Application.deleteMany({ gig: gig._id });
    await gig.deleteOne();

    return res.json({ success: true, message: "Gig deleted", data: null });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to delete gig" });
  }
};

exports.applyToGig = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({ success: false, message: "Only students can apply" });
    }

    const profile = await StudentProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res.status(400).json({
        success: false,
        message: "Please complete your student profile before applying",
      });
    }

    const gig = await Gig.findById(req.params.id);
    if (!gig) {
      return res.status(404).json({ success: false, message: "Gig not found" });
    }

    if (gig.status !== "open") {
      return res.status(400).json({ success: false, message: "Gig is not available for application" });
    }

    const existingApplication = await Application.findOne({
      gig: gig._id,
      student: req.user._id,
    });

    if (existingApplication) {
      return res.status(409).json({ success: false, message: "You already applied to this gig" });
    }

    const application = await Application.create({
      gig: gig._id,
      student: req.user._id,
      coverLetter: req.body.coverLetter ? req.body.coverLetter.trim() : "",
    });

    return res.status(201).json({ success: true, message: "Application submitted", data: application });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: "You already applied to this gig" });
    }
    if (error.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid gig ID" });
    }
    return res.status(500).json({ success: false, message: "Unable to submit application" });
  }
};

exports.getApplicationsForGig = async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) {
      return res.status(404).json({ success: false, message: "Gig not found" });
    }

    if (gig.business.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const applications = await Application.find({ gig: gig._id })
      .populate({ path: "student", select: "name email role" })
      .sort({ createdAt: -1 });

    const studentIds = applications.map((a) => a.student?._id).filter(Boolean);
    const profiles = await StudentProfile.find({ user: { $in: studentIds } });
    const profileMap = Object.fromEntries(
      profiles.map((p) => [p.user.toString(), p])
    );

    const data = applications.map((app) => {
      const obj = app.toObject();
      const sid = obj.student?._id?.toString();
      obj.studentProfile = sid ? profileMap[sid] || null : null;
      return obj;
    });

    return res.json({ success: true, message: "Applications loaded", data });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to load applications" });
  }
};

exports.completeGig = async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) {
      return res.status(404).json({ success: false, message: "Gig not found" });
    }

    if (gig.business.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Only the owning business can complete this gig",
      });
    }

    if (gig.status !== "assigned") {
      return res.status(400).json({
        success: false,
        message: "Only assigned gigs can be completed",
      });
    }

    const acceptedApplication = await Application.findOne({
      gig: gig._id,
      status: "accepted",
    });

    if (!acceptedApplication) {
      return res.status(400).json({
        success: false,
        message: "No accepted application found for this gig",
      });
    }

    gig.status = "completed";
    await gig.save();

    acceptedApplication.status = "completed";
    await acceptedApplication.save();

    return res.json({ success: true, message: "Gig completed", data: gig });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to complete gig" });
  }
};
