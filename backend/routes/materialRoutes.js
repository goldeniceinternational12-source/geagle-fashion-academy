
const express = require("express");
const controller = require("../controllers/materialController");

const {
  authenticate,
  instructorOnly
} = require("../middleware/authMiddleware");

const router = express.Router();

const handle = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

router.get(
  "/courses",
  authenticate,
  instructorOnly,
  handle(controller.getCourses)
);

router.post(
  "/upload-url",
  authenticate,
  instructorOnly,
  handle(controller.createUploadUrl)
);

router.post(
  "/complete",
  authenticate,
  instructorOnly,
  handle(controller.completeUpload)
);

router.get(
  "/:id/file",
  authenticate,
  handle(controller.getFile)
);

router.get(
  "/student",
  authenticate,
  handle(controller.getStudentMaterials)
);

module.exports = router;
