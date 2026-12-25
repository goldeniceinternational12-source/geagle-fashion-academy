const prisma = require("../config/database");

const handle = (fn) => async (req, res, next) => {
  try {
    await fn(req, res, next);
  } catch (error) {
    console.error("Assignment API error:", error);
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: "An error occurred while processing the assignment request."
      });
    }
  }
};

const instructorCourses = handle(async (req, res) => {
  const courses = await prisma.course.findMany({
    where: { instructorId: req.user.id },
    select: {
      id: true,
      title: true,
      description: true,
      price: true
    },
    orderBy: { createdAt: "desc" }
  });

  res.json({ success: true, courses });
});

const listInstructorAssignments = handle(async (req, res) => {
  const assignments = await prisma.assignment.findMany({
    where: { instructorId: req.user.id },
    include: {
      course: { select: { id: true, title: true } },
      _count: { select: { submissions: true } }
    },
    orderBy: { createdAt: "desc" }
  });

  res.json({ success: true, assignments });
});

const createAssignment = handle(async (req, res) => {
  const { title, instructions, courseId, dueDate } = req.body;

  if (!title?.trim() || !instructions?.trim() || !courseId) {
    return res.status(400).json({
      success: false,
      message: "Title, instructions and course are required."
    });
  }

  const course = await prisma.course.findFirst({
    where: { id: courseId, instructorId: req.user.id }
  });

  if (!course) {
    return res.status(403).json({
      success: false,
      message: "You can only create assignments for your own courses."
    });
  }

  let parsedDate = null;

  if (dueDate) {
    parsedDate = new Date(dueDate);
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid deadline."
      });
    }
  }

  const assignment = await prisma.assignment.create({
    data: {
      title: title.trim(),
      instructions: instructions.trim(),
      courseId,
      instructorId: req.user.id,
      dueDate: parsedDate
    },
    include: {
      course: { select: { id: true, title: true } }
    }
  });

  res.status(201).json({
    success: true,
    message: "Assignment created successfully.",
    assignment
  });
});

const updateAssignment = handle(async (req, res) => {
  const { id } = req.params;
  const { title, instructions, dueDate } = req.body;

  const existing = await prisma.assignment.findFirst({
    where: { id, instructorId: req.user.id }
  });

  if (!existing) {
    return res.status(404).json({
      success: false,
      message: "Assignment not found."
    });
  }

  const data = {};

  if (title !== undefined) {
    if (!title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Assignment title cannot be empty."
      });
    }
    data.title = title.trim();
  }

  if (instructions !== undefined) {
    if (!instructions.trim()) {
      return res.status(400).json({
        success: false,
        message: "Instructions cannot be empty."
      });
    }
    data.instructions = instructions.trim();
  }

  if (dueDate !== undefined) {
    if (dueDate === null || dueDate === "") {
      data.dueDate = null;
    } else {
      const parsedDate = new Date(dueDate);
      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid deadline."
        });
      }
      data.dueDate = parsedDate;
    }
  }

  const assignment = await prisma.assignment.update({
    where: { id },
    data,
    include: {
      course: { select: { id: true, title: true } }
    }
  });

  res.json({
    success: true,
    message: "Assignment updated successfully.",
    assignment
  });
});

const deleteAssignment = handle(async (req, res) => {
  const { id } = req.params;

  const existing = await prisma.assignment.findFirst({
    where: { id, instructorId: req.user.id },
    select: { id: true }
  });

  if (!existing) {
    return res.status(404).json({
      success: false,
      message: "Assignment not found."
    });
  }

  await prisma.$transaction([
    prisma.assignmentSubmission.deleteMany({
      where: { assignmentId: id }
    }),
    prisma.assignment.delete({ where: { id } })
  ]);

  res.json({
    success: true,
    message: "Assignment and its submissions deleted."
  });
});

const getSubmissions = handle(async (req, res) => {
  const { id } = req.params;

  const assignment = await prisma.assignment.findFirst({
    where: { id, instructorId: req.user.id },
    include: {
      course: { select: { id: true, title: true } },
      submissions: {
        include: {
          student: {
            select: {
              id: true,
              fullName: true,
              email: true
            }
          }
        },
        orderBy: { submittedAt: "desc" }
      }
    }
  });

  if (!assignment) {
    return res.status(404).json({
      success: false,
      message: "Assignment not found."
    });
  }

  res.json({
    success: true,
    assignment
  });
});

const gradeSubmission = handle(async (req, res) => {
  const { submissionId } = req.params;
  const { grade, feedback } = req.body;

  if (grade === undefined || grade === null || grade === "") {
    return res.status(400).json({
      success: false,
      message: "A grade is required."
    });
  }

  const numericGrade = Number(grade);

  if (!Number.isFinite(numericGrade) || numericGrade < 0 || numericGrade > 100) {
    return res.status(400).json({
      success: false,
      message: "Grade must be between 0 and 100."
    });
  }

  const submission = await prisma.assignmentSubmission.findFirst({
    where: {
      id: submissionId,
      assignment: { instructorId: req.user.id }
    }
  });

  if (!submission) {
    return res.status(404).json({
      success: false,
      message: "Submission not found."
    });
  }

  const updated = await prisma.assignmentSubmission.update({
    where: { id: submissionId },
    data: {
      grade: numericGrade,
      feedback: typeof feedback === "string" ? feedback.trim() : null,
      gradedAt: new Date()
    },
    include: {
      student: {
        select: { id: true, fullName: true, email: true }
      }
    }
  });

  res.json({
    success: true,
    message: "Submission graded successfully.",
    submission: updated
  });
});

const listStudentAssignments = handle(async (req, res) => {
  const enrolments = await prisma.enrolment.findMany({
    where: { studentId: req.user.id },
    select: { courseId: true }
  });

  const courseIds = enrolments.map(item => item.courseId);

  const assignments = await prisma.assignment.findMany({
    where: { courseId: { in: courseIds } },
    include: {
      course: { select: { id: true, title: true } },
      submissions: {
        where: { studentId: req.user.id }
      }
    },
    orderBy: { createdAt: "desc" }
  });

  res.json({ success: true, assignments });
});

const submitAssignment = handle(async (req, res) => {
  const { id } = req.params;
  const { answer } = req.body;

  if (typeof answer !== "string" || !answer.trim()) {
    return res.status(400).json({
      success: false,
      message: "Please enter your answer before submitting."
    });
  }

  const assignment = await prisma.assignment.findFirst({
    where: {
      id,
      course: {
        enrolments: {
          some: { studentId: req.user.id }
        }
      }
    }
  });

  if (!assignment) {
    return res.status(404).json({
      success: false,
      message: "Assignment not found or you are not enrolled in its course."
    });
  }

  if (assignment.dueDate && new Date() > assignment.dueDate) {
    return res.status(400).json({
      success: false,
      message: "The deadline for this assignment has passed."
    });
  }

  const submission = await prisma.assignmentSubmission.upsert({
    where: {
      assignmentId_studentId: {
        assignmentId: id,
        studentId: req.user.id
      }
    },
    create: {
      assignmentId: id,
      studentId: req.user.id,
      answer: answer.trim()
    },
    update: {
      answer: answer.trim(),
      submittedAt: new Date(),
      grade: null,
      feedback: null,
      gradedAt: null
    }
  });

  res.status(201).json({
    success: true,
    message: "Assignment submitted successfully.",
    submission
  });
});

module.exports = {
  instructorCourses,
  listInstructorAssignments,
  createAssignment,
  updateAssignment,
  deleteAssignment,
  getSubmissions,
  gradeSubmission,
  listStudentAssignments,
  submitAssignment
};
