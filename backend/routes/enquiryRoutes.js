const express = require("express");
const router = express.Router();

const {
  createEnquiry,
  getEnquiries,
  updateEnquiry
} = require("../controllers/enquiryController");

const {
  authenticate,
  adminOnly
} = require("../middleware/authMiddleware");

// Public customer enquiry submission
router.post("/", createEnquiry);

// Admin-only enquiry management
router.get("/", authenticate, adminOnly, getEnquiries);
router.patch("/:id", authenticate, adminOnly, updateEnquiry);

module.exports = router;
