const express = require("express");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const {
  getStudentProfile,
  upsertStudentProfile,
  getBusinessProfile,
  upsertBusinessProfile,
} = require("../controllers/profileController");

const router = express.Router();

router.get("/student", protect, authorizeRoles("student"), getStudentProfile);
router.put("/student", protect, authorizeRoles("student"), upsertStudentProfile);
router.get("/business", protect, authorizeRoles("business"), getBusinessProfile);
router.put("/business", protect, authorizeRoles("business"), upsertBusinessProfile);

module.exports = router;
