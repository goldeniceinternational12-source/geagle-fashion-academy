const express = require("express");

const controller = require("../controllers/adminController");

const {
  authenticate,
  adminOnly
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authenticate, adminOnly);

router.get("/dashboard-stats", controller.getDashboardStats);

router.get(
  "/instructors",
  controller.getInstructors
);

router.patch(
  "/instructors/:id/approval",
  controller.updateInstructorApproval
);

router.get("/courses", controller.getCourseAssignments);

router.patch(
  "/instructors/:id/courses",
  controller.assignCourse
);
router.post("/courses", controller.createCourse);
router.get("/students", controller.getStudents);
router.post("/enrolments", controller.enrolStudent);

router.patch("/courses/:id/fee", controller.updateCourseFee);

module.exports = router;
