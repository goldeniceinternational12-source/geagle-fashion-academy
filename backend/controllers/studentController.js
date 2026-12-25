const prisma = require("../config/database");

// Get the authenticated student's profile
exports.getProfile = async (req, res) => {
  const student = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      role: true,
      approval: true,
      createdAt: true
    }
  });

  if (!student) {
    return res.status(404).json({
      success: false,
      message: "Student account not found."
    });
  }

  return res.json({
    success: true,
    student
  });
};

// Get dashboard statistics and enrolled courses
exports.getDashboard = async (req, res) => {
  const studentId = req.user.id;

  const [student, enrolments, materialCount] = await Promise.all([
    prisma.user.findUnique({
      where: { id: studentId },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        approval: true,
        createdAt: true
      }
    }),

    prisma.enrolment.findMany({
      where: { studentId },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            description: true,
            price: true,
            imageUrl: true
          }
        }
      },
      orderBy: { createdAt: "desc" }
    }),

    prisma.material.count({
      where: {
        course: {
          enrolments: {
            some: { studentId }
          }
        }
      }
    })
  ]);

  if (!student) {
    return res.status(404).json({
      success: false,
      message: "Student account not found."
    });
  }

  return res.json({
    success: true,
    student,
    enrolments,
    statistics: {
      enrolledCourses: enrolments.length,
      learningMaterials: materialCount
    }
  });
};

// List available courses
exports.getCourses = async (req, res) => {
  const studentId = req.user.id;

  const [courses, enrolments] = await Promise.all([
    prisma.course.findMany({
      select: {
        id: true,
        title: true,
        description: true,
        price: true,
        imageUrl: true,
        createdAt: true
      },
      orderBy: { createdAt: "desc" }
    }),

    prisma.enrolment.findMany({
      where: { studentId },
      select: { courseId: true }
    })
  ]);

  const enrolledIds = new Set(
    enrolments.map((item) => item.courseId)
  );

  return res.json({
    success: true,
    courses: courses.map((course) => ({
      ...course,
      enrolled: enrolledIds.has(course.id)
    }))
  });
};

// List learning materials belonging to enrolled courses
exports.getMaterials = async (req, res) => {
  const studentId = req.user.id;

  const materials = await prisma.material.findMany({
    where: {
      course: {
        enrolments: {
          some: { studentId }
        }
      }
    },
    select: {
      id: true,
      title: true,
      description: true,
      type: true,
      createdAt: true,
      course: {
        select: {
          id: true,
          title: true
        }
      },
      instructor: {
        select: {
          fullName: true
        }
      }
    },
    orderBy: { createdAt: "desc" }
  });

  return res.json({
    success: true,
    materials
  });
};
