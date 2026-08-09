const Application = require("../models/Application");
const Gig = require("../models/Gig");
const StudentProfile = require("../models/StudentProfile");
const BusinessProfile = require("../models/BusinessProfile");

exports.getMyApplications = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({ success: false, message: "Only students can view their applications" });
    }

    const applications = await Application.find({ student: req.user._id })
      .populate({
        path: "gig",
        select: "title salary location city status date business requiredSkills availability",
        populate: { path: "business", select: "name email" },
      })
      .sort({ createdAt: -1 });

    const businessIds = [
      ...new Set(
        applications
          .map((app) => app.gig?.business?._id?.toString())
          .filter(Boolean)
      ),
    ];

    const profiles = await BusinessProfile.find({ user: { $in: businessIds } });
    const profileMap = Object.fromEntries(
      profiles.map((p) => [p.user.toString(), p])
    );

    const data = applications.map((app) => {
      const obj = app.toObject();
      const businessId = obj.gig?.business?._id?.toString();
      if (businessId && profileMap[businessId]) {
        obj.gig.businessProfile = {
          businessName: profileMap[businessId].businessName,
          city: profileMap[businessId].city,
        };
      }
      return obj;
    });

    return res.json({ success: true, message: "Applications loaded", data });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to load applications" });
  }
};

exports.getBusinessCandidates = async (req, res) => {
  try {
    if (req.user.role !== "business") {
      return res.status(403).json({ success: false, message: "Only businesses can view candidates" });
    }

    const gigs = await Gig.find({ business: req.user._id }).select("_id title salary status");
    const gigIds = gigs.map((g) => g._id);

    const applications = await Application.find({ gig: { $in: gigIds } })
      .populate({ path: "student", select: "name email" })
      .populate({ path: "gig", select: "title salary status city location date" })
      .sort({ createdAt: -1 });

    const studentIds = applications.map((a) => a.student?._id).filter(Boolean);
    const profiles = await StudentProfile.find({ user: { $in: studentIds } });
    const profileMap = Object.fromEntries(
      profiles.map((p) => [p.user.toString(), p])
    );

    const data = applications.map((app) => {
      const obj = app.toObject();
      const studentId = obj.student?._id?.toString();
      obj.studentProfile = studentId ? profileMap[studentId] || null : null;
      return obj;
    });

    return res.json({ success: true, message: "Candidates loaded", data });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to load candidates" });
  }
};

exports.updateApplicationStatus = async (req, res) => {
  try {
    if (req.user.role !== "business") {
      return res.status(403).json({ success: false, message: "Only businesses can update application status" });
    }

    const { status } = req.body;
    const normalizedStatus = String(status || "").toLowerCase();

    if (!["accepted", "rejected"].includes(normalizedStatus)) {
      return res.status(400).json({ success: false, message: "Status must be accepted or rejected" });
    }

    const application = await Application.findById(req.params.id).populate("gig");
    if (!application) {
      return res.status(404).json({ success: false, message: "Application not found" });
    }

    if (!application.gig) {
      return res.status(404).json({ success: false, message: "Related gig not found" });
    }

    if (application.gig.business.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized to update this application" });
    }

    if (application.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: `Application is already ${application.status}`,
      });
    }

    if (normalizedStatus === "accepted") {
      if (application.gig.status !== "open") {
        return res.status(400).json({ success: false, message: "Only open gigs can accept an applicant" });
      }

      application.status = "accepted";
      application.gig.status = "assigned";
      await application.gig.save();
      await application.save();

      await Application.updateMany(
        { gig: application.gig._id, _id: { $ne: application._id }, status: "pending" },
        { status: "rejected" }
      );

      return res.json({ success: true, message: "Application accepted", data: application });
    }

    application.status = "rejected";
    await application.save();

    return res.json({ success: true, message: "Application rejected", data: application });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to update application" });
  }
};
