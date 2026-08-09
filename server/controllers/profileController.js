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

exports.getStudentProfile = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ user: req.user._id });
    return res.json({ success: true, message: "Student profile retrieved", data: profile });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to load student profile" });
  }
};

exports.upsertStudentProfile = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({ success: false, message: "Only students can manage student profiles" });
    }

    const { name, phone, city, college, education, skills, availability } = req.body;

    if (!name || !phone || !city || !college || !education) {
      return res.status(400).json({ success: false, message: "Please complete all required student profile fields" });
    }

    const profile = await StudentProfile.findOneAndUpdate(
      { user: req.user._id },
      {
        user: req.user._id,
        name: name.trim(),
        phone: phone.trim(),
        city: city.trim(),
        college: college.trim(),
        education: education.trim(),
        skills: normalizeArray(skills),
        availability: normalizeArray(availability),
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return res.json({ success: true, message: "Student profile saved", data: profile });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to save student profile" });
  }
};

exports.getBusinessProfile = async (req, res) => {
  try {
    const profile = await BusinessProfile.findOne({ user: req.user._id });
    return res.json({ success: true, message: "Business profile retrieved", data: profile });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to load business profile" });
  }
};

exports.upsertBusinessProfile = async (req, res) => {
  try {
    if (req.user.role !== "business") {
      return res.status(403).json({ success: false, message: "Only businesses can manage business profiles" });
    }

    const { businessName, businessType, description, phone, address, city } = req.body;

    if (!businessName || !businessType || !description || !phone || !address || !city) {
      return res.status(400).json({ success: false, message: "Please complete all required business profile fields" });
    }

    const profile = await BusinessProfile.findOneAndUpdate(
      { user: req.user._id },
      {
        user: req.user._id,
        businessName: businessName.trim(),
        businessType: businessType.trim(),
        description: description.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return res.json({ success: true, message: "Business profile saved", data: profile });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to save business profile" });
  }
};
