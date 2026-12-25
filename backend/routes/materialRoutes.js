const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const controller = require("../controllers/materialController");

const {
  authenticate,
  instructorOnly
} = require("../middleware/authMiddleware");

const router = express.Router();

const uploadDir = path.resolve(
  __dirname,
  "../uploads/materials"
);

fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: uploadDir,

  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, crypto.randomUUID() + ext);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 100 * 1024 * 1024,
    files: 1
  },
  fileFilter: (req, file, cb) => {
    const allowed =
      file.mimetype.startsWith("image/") ||
      file.mimetype === "application/pdf" ||
      file.mimetype.startsWith("video/");

    if (!allowed) {
      return cb(new Error("Only pictures, PDFs and videos are allowed."));
    }

    cb(null, true);
  }
});

router.get(
  "/courses",
  authenticate,
  instructorOnly,
  controller.getCourses
);

router.post(
  "/upload",
  authenticate,
  instructorOnly,
  upload.single("file"),
  controller.uploadMaterial
);

router.get(
  "/:id/file",
  authenticate,
  controller.getFile
);

router.get(
  "/student",
  authenticate,
  controller.getStudentMaterials
);

module.exports = router;
