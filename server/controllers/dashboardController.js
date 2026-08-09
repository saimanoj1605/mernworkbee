const Gig = require("../models/Gig");
const Application = require("../models/Application");
const StudentProfile = require("../models/StudentProfile");
const BusinessProfile = require("../models/BusinessProfile");

exports.getStudentDashboard = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Only students can access student dashboard",
      });
    }

    const profile = await StudentProfile.findOne({ user: req.user._id });
    const applications = await Application.find({ student: req.user._id }).populate({
      path: "gig",
      select: "salary status title",
    });
    const openGigsCount = await Gig.countDocuments({ status: "open" });
    const completedApps = applications.filter((app) => app.status === "completed");
    const earnings = completedApps.reduce(
      (sum, application) => sum + (application.gig?.salary || 0),
      0
    );

    return res.json({
      success: true,
      message: "Student dashboard loaded",
      data: {
        welcomeName: profile?.name || req.user.name,
        profileCompletion: profile ? 100 : 0,
        availableGigs: openGigsCount,
        totalApplications: applications.length,
        pendingApplications: applications.filter((app) => app.status === "pending").length,
        acceptedApplications: applications.filter((app) => app.status === "accepted").length,
        rejectedApplications: applications.filter((app) => app.status === "rejected").length,
        completedJobs: completedApps.length,
        totalEarnings: earnings,
        hasProfile: Boolean(profile),
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to load student dashboard" });
  }
};

exports.getBusinessDashboard = async (req, res) => {
  try {
    if (req.user.role !== "business") {
      return res.status(403).json({
        success: false,
        message: "Only businesses can access business dashboard",
      });
    }

    const profile = await BusinessProfile.findOne({ user: req.user._id });
    const gigs = await Gig.find({ business: req.user._id });
    const applications = await Application.find({
      gig: { $in: gigs.map((gig) => gig._id) },
    });

    return res.json({
      success: true,
      message: "Business dashboard loaded",
      data: {
        welcomeName: profile?.businessName || req.user.name,
        profileCompletion: profile ? 100 : 0,
        hasProfile: Boolean(profile),
        totalGigs: gigs.length,
        openGigs: gigs.filter((gig) => gig.status === "open").length,
        assignedGigs: gigs.filter((gig) => gig.status === "assigned").length,
        completedGigs: gigs.filter((gig) => gig.status === "completed").length,
        totalApplications: applications.length,
        acceptedCandidates: applications.filter((app) => app.status === "accepted").length,
        pendingApplications: applications.filter((app) => app.status === "pending").length,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to load business dashboard" });
  }
};

exports.getStudentEarnings = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Only students can view earnings",
      });
    }

    const applications = await Application.find({
      student: req.user._id,
      status: "completed",
    })
      .populate({
        path: "gig",
        select: "title salary location city date business",
        populate: { path: "business", select: "name" },
      })
      .sort({ updatedAt: -1 });

    const jobs = applications
      .filter((app) => app.gig)
      .map((app) => ({
        applicationId: app._id,
        title: app.gig.title,
        salary: app.gig.salary,
        location: app.gig.location,
        city: app.gig.city,
        date: app.gig.date,
        completedAt: app.updatedAt,
        businessName: app.gig.business?.name || "Business",
      }));

    const totalEarnings = jobs.reduce((sum, job) => sum + (job.salary || 0), 0);

    return res.json({
      success: true,
      message: "Earnings loaded",
      data: {
        completedJobs: jobs.length,
        totalEarnings,
        jobs,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to load earnings" });
  }
};
