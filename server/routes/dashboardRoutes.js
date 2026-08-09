const express = require("express");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const {
  getStudentDashboard,
  getBusinessDashboard,
  getStudentEarnings,
} = require("../controllers/dashboardController");

const router = express.Router();

router.get("/student/earnings", protect, authorizeRoles("student"), getStudentEarnings);
router.get("/student", protect, authorizeRoles("student"), getStudentDashboard);
router.get("/business", protect, authorizeRoles("business"), getBusinessDashboard);

module.exports = router;
