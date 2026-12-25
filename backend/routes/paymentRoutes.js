const express = require("express");
const multer = require("multer");
const controller = require("../controllers/paymentController");
const {
  authenticate,
  adminOnly,
  studentOnly
} = require("../middleware/authMiddleware");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "application/pdf"];
    if (!allowed.includes(file.mimetype)) {
      return cb(new Error("Only JPG, PNG and PDF receipts are allowed."));
    }
    cb(null, true);
  }
});

const handle = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

router.use(authenticate);

router.get("/settings", adminOnly, handle(controller.getSettings));
router.put("/settings", adminOnly, handle(controller.saveSettings));

router.get("/student/settings", studentOnly, handle(controller.getSettings));
router.get("/student", studentOnly, handle(controller.getStudentPayments));

router.post(
  "/student",
  studentOnly,
  upload.single("receipt"),
  handle(controller.submitPayment)
);

router.get("/admin", adminOnly, handle(controller.getAllPayments));
router.patch("/admin/:id", adminOnly, handle(controller.reviewPayment));

router.get("/receipt/:id", handle(controller.viewReceipt));

module.exports = router;