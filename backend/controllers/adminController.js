const prisma = require("../config/database");

// Get all instructors
exports.getInstructors = async (req, res) => {
  const instructors = await prisma.user.findMany({
    where: {
      role: "INSTRUCTOR"
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      role: true,
      approval: true,
      createdAt: true
    },
    orderBy: {
      createdAt: "desc"
    }
  });

  return res.json({
    success: true,
    instructors
  });
};

// Approve or reject an instructor
exports.updateInstructorApproval = async (req, res) => {
  const { id } = req.params;
  const { approval } = req.body;

  if (!["APPROVED", "REJECTED"].includes(approval)) {
    return res.status(400).json({
      success: false,
      message: "Approval must be APPROVED or REJECTED."
    });
  }

  const instructor = await prisma.user.findFirst({
    where: {
      id,
      role: "INSTRUCTOR"
    }
  });

  if (!instructor) {
    return res.status(404).json({
      success: false,
      message: "Instructor not found."
    });
  }

  const updated = await prisma.user.update({
    where: { id },
    data: { approval },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true,
      approval: true
    }
  });

  return res.json({
    success: true,
    message: `Instructor ${approval.toLowerCase()} successfully.`,
    instructor: updated
  });
};
exports.getCourseAssignments = async (req, res) => {
  try {
    const courses = await prisma.course.findMany({
      select: {
        id: true,
        title: true,
        description: true,
        price: true,
        instructorId: true,
        instructor: {
          select: { fullName: true }
        }
      },
      orderBy: { title: "asc" }
    });

    return res.json({ success: true, courses });
  } catch (error) {
    console.error("Course assignments:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load courses."
    });
  }
};

exports.assignCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const { courseId } = req.body;

    if (!courseId || typeof courseId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Select a course."
      });
    }

    const instructor = await prisma.user.findFirst({
      where: {
        id,
        role: "INSTRUCTOR",
        approval: "APPROVED"
      }
    });

    if (!instructor) {
      return res.status(404).json({
        success: false,
        message: "Approved instructor not found."
      });
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId }
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found."
      });
    }

    const updated = await prisma.course.update({
      where: { id: courseId },
      data: { instructorId: id }
    });

    return res.json({
      success: true,
      message: "Course assigned successfully.",
      course: updated
    });
  } catch (error) {
    console.error("Assign course:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to assign course."
    });
  }
};

exports.createCourse = async (req, res) => {
  try {
    const { title, description, price, instructorId } = req.body;

    if (
      typeof title !== "string" || !title.trim() ||
      typeof description !== "string" || !description.trim() ||
      typeof instructorId !== "string" || !instructorId.trim() ||
      price === undefined || price === null || price === "" ||
      !Number.isFinite(Number(price)) || Number(price) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a title, description, valid fee and instructor."
      });
    }

    const instructor = await prisma.user.findFirst({
      where: {
        id: instructorId,
        role: "INSTRUCTOR",
        approval: "APPROVED"
      }
    });

    if (!instructor) {
      return res.status(400).json({
        success: false,
        message: "Select an approved instructor."
      });
    }

    const course = await prisma.course.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        price: Number(price),
        instructorId
      },
      include: {
        instructor: {
          select: { id: true, fullName: true }
        }
      }
    });

    return res.status(201).json({
      success: true,
      message: "Course created successfully.",
      course
    });
  } catch (error) {
    console.error("Create course:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to create course."
    });
  }
};

// ==========================================
// ADMIN STUDENT ENROLMENT
// ==========================================

exports.getStudents = async (req, res) => {
  try {
    const students = await prisma.user.findMany({
      where: { role: "STUDENT" },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        approval: true,
        enrolments: {
          include: {
            course: {
              select: { id: true, title: true }
            }
          }
        }
      },
      orderBy: { fullName: "asc" }
    });

    return res.json({ success: true, students });
  } catch (error) {
    console.error("Get students:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load students."
    });
  }
};

exports.enrolStudent = async (req, res) => {
  try {
    const { studentId, courseId } = req.body;

    if (
      typeof studentId !== "string" || !studentId.trim() ||
      typeof courseId !== "string" || !courseId.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Select a student and a course."
      });
    }

    const student = await prisma.user.findFirst({
      where: { id: studentId, role: "STUDENT" }
    });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found."
      });
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId }
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found."
      });
    }

    const existing = await prisma.enrolment.findUnique({
      where: {
        studentId_courseId: { studentId, courseId }
      }
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Student is already enrolled in this course."
      });
    }

    const enrolment = await prisma.enrolment.create({
      data: { studentId, courseId }
    });

    return res.status(201).json({
      success: true,
      message: "Student enrolled successfully.",
      enrolment
    });
  } catch (error) {
    console.error("Enrol student:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to enrol student."
    });
  }
};


// Get real dashboard statistics and recent activity
exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalStudents,
      totalCourses,
      pendingPayments,
      totalInstructors,
      totalEnquiries,
      users,
      courses,
      payments,
      enquiries
    ] = await Promise.all([
      prisma.user.count({ where: { role: "STUDENT" } }),
      prisma.course.count(),
      prisma.payment.count({ where: { status: "PENDING" } }),
      prisma.user.count({ where: { role: "INSTRUCTOR" } }),
      prisma.enquiry.count(),

      prisma.user.findMany({
        where: { role: { in: ["STUDENT", "INSTRUCTOR"] } },
        select: { fullName: true, role: true, createdAt: true },
        orderBy: { createdAt: "desc" },
        take: 10
      }),

      prisma.course.findMany({
        select: { title: true, createdAt: true },
        orderBy: { createdAt: "desc" },
        take: 10
      }),

      prisma.payment.findMany({
        select: {
          status: true,
          createdAt: true,
          student: { select: { fullName: true } },
          course: { select: { title: true } }
        },
        orderBy: { createdAt: "desc" },
        take: 10
      }),

      prisma.enquiry.findMany({
        select: { name: true, subject: true, createdAt: true },
        orderBy: { createdAt: "desc" },
        take: 10
      })
    ]);

    const activity = [
      ...users.map(item => ({
        title: item.role === "STUDENT"
          ? "New student registration"
          : "New instructor registration",
        description: item.fullName,
        createdAt: item.createdAt
      })),

      ...courses.map(item => ({
        title: "New course added",
        description: item.title,
        createdAt: item.createdAt
      })),

      ...payments.map(item => ({
        title: "Payment " + item.status.toLowerCase(),
        description: `${item.student.fullName} - ${item.course.title}`,
        createdAt: item.createdAt
      })),

      ...enquiries.map(item => ({
        title: "New enquiry received",
        description: `${item.name}${item.subject ? " - " + item.subject : ""}`,
        createdAt: item.createdAt
      }))
    ]
      .sort((a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 10);

    return res.json({
      success: true,
      stats: {
        totalStudents,
        totalCourses,
        pendingPayments,
        totalInstructors,
        totalEnquiries,
        customOrders: await prisma.customOrder.count()
      },
      activity
    });
  } catch (error) {
    console.error("Dashboard statistics:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load dashboard statistics."
    });
  }
};

exports.updateCourseFee = async (req, res) => {
  try {
    const { id } = req.params;
    const { price } = req.body;

    if (
      price === undefined ||
      price === null ||
      String(price).trim() === "" ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0 ||
      Number(price) > 9999999999.99
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid course fee."
      });
    }

    const course = await prisma.course.findUnique({
      where: { id }
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found."
      });
    }

    const updated = await prisma.course.update({
      where: { id },
      data: {
        price: Number(price)
      }
    });

    return res.json({
      success: true,
      message: "Course fee updated successfully.",
      course: updated
    });

  } catch (error) {
    console.error("Update course fee:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update course fee."
    });
  }
};
