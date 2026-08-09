const express = require("express");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const {
  getMyApplications,
  updateApplicationStatus,
  getBusinessCandidates,
} = require("../controllers/applicationController");

const router = express.Router();

router.get("/my", protect, authorizeRoles("student"), getMyApplications);
router.get("/candidates", protect, authorizeRoles("business"), getBusinessCandidates);
router.patch("/:id/status", protect, authorizeRoles("business"), updateApplicationStatus);

module.exports = router;
