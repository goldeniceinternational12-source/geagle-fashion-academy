
const express = require("express");
const controller = require("../controllers/paymentController");

const {
  authenticate,
  adminOnly,
  studentOnly
} = require("../middleware/authMiddleware");

const router = express.Router();

const handle = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

router.use(authenticate);

router.get("/settings", adminOnly, handle(controller.getSettings));
router.put("/settings", adminOnly, handle(controller.saveSettings));

router.get("/student/settings", studentOnly, handle(controller.getSettings));
router.get("/student", studentOnly, handle(controller.getStudentPayments));

router.post(
  "/student/upload-url",
  studentOnly,
  handle(controller.createReceiptUploadUrl)
);

router.post(
  "/student/complete",
  studentOnly,
  handle(controller.completeReceiptUpload)
);

router.get("/admin", adminOnly, handle(controller.getAllPayments));
router.patch("/admin/:id", adminOnly, handle(controller.reviewPayment));

router.get("/receipt/:id", handle(controller.viewReceipt));

module.exports = router;
