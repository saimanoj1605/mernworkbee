const express = require("express");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const {
  getAllGigs,
  getGigById,
  getMyGigs,
  createGig,
  updateGig,
  deleteGig,
  applyToGig,
  getApplicationsForGig,
  completeGig,
} = require("../controllers/gigController");

const router = express.Router();

router.get("/", getAllGigs);
router.get("/my", protect, authorizeRoles("business"), getMyGigs);
router.get("/mine", protect, authorizeRoles("business"), getMyGigs);
router.post("/", protect, authorizeRoles("business"), createGig);
router.get("/:id", protectOptional, getGigById);
router.put("/:id", protect, authorizeRoles("business"), updateGig);
router.delete("/:id", protect, authorizeRoles("business"), deleteGig);
router.post("/:id/apply", protect, authorizeRoles("student"), applyToGig);
router.get("/:id/applications", protect, authorizeRoles("business"), getApplicationsForGig);
router.patch("/:id/complete", protect, authorizeRoles("business"), completeGig);

// Optional auth so students see their application status on gig details
function protectOptional(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next();
  }
  return protect(req, res, next);
}

module.exports = router;
