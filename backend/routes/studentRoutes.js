const express = require("express");
const controller = require("../controllers/studentController");
const assignmentController = require("../controllers/assignmentController");
const {
  authenticate,
  studentOnly
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authenticate, studentOnly);

router.get("/me", controller.getProfile);
router.get("/dashboard", controller.getDashboard);
router.get("/courses", controller.getCourses);
router.get("/materials", controller.getMaterials);
router.get("/assignments", assignmentController.listStudentAssignments);
router.post("/assignments/:id/submit", assignmentController.submitAssignment);

module.exports = router;
