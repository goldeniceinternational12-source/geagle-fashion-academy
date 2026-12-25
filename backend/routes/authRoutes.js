const express = require("express");
const controller = require("../controllers/authController");

const router = express.Router();

router.post("/register/student", controller.registerStudent);
router.post("/register/instructor", controller.registerInstructor);
router.post("/login", controller.login);

const { authenticate, adminOnly } = require("../middleware/authMiddleware");

router.patch(
  "/admin/change-password",
  authenticate,
  adminOnly,
  controller.changeAdminPassword
);

module.exports = router;