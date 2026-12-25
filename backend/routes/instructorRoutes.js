const express = require("express");
const controller = require("../controllers/assignmentController");
const {
  authenticate,
  instructorOnly
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authenticate, instructorOnly);

router.get("/courses", controller.instructorCourses);
router.get("/assignments", controller.listInstructorAssignments);
router.post("/assignments", controller.createAssignment);
router.patch("/assignments/:id", controller.updateAssignment);
router.delete("/assignments/:id", controller.deleteAssignment);
router.get("/assignments/:id/submissions", controller.getSubmissions);
router.patch("/submissions/:submissionId/grade", controller.gradeSubmission);

module.exports = router;
