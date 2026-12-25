const prisma = require("../config/database");
const fs = require("fs");
const path = require("path");

exports.getCourses = async (req, res) => {
  const courses = await prisma.course.findMany({
    where: { instructorId: req.user.id },
    select: {
      id: true,
      title: true,
      description: true
    }
  });

  res.json({ success: true, courses });
};

exports.uploadMaterial = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Please select a file."
    });
  }

  const cleanup = () => {
    fs.unlink(req.file.path, () => {});
  };

  try {
    const { title, courseId, description } = req.body;

    if (!title?.trim() || !courseId) {
      cleanup();
      return res.status(400).json({
        success: false,
        message: "Material title and course are required."
      });
    }

    const course = await prisma.course.findFirst({
      where: {
        id: courseId,
        instructorId: req.user.id
      }
    });

    if (!course) {
      cleanup();
      return res.status(403).json({
        success: false,
        message: "This course is not assigned to you."
      });
    }

    const mime = req.file.mimetype;
    let type;

    if (mime.startsWith("image/")) type = "IMAGE";
    else if (mime === "application/pdf") type = "PDF";
    else if (mime.startsWith("video/")) type = "VIDEO";

    if (!type) {
      cleanup();
      return res.status(400).json({
        success: false,
        message: "Only pictures, PDFs and videos are allowed."
      });
    }

    const material = await prisma.material.create({
      data: {
        title: title.trim(),
        description: description?.trim() || null,
        courseId,
        instructorId: req.user.id,
        type,
        storageKey: req.file.filename
      }
    });

    res.status(201).json({
      success: true,
      message: "Material shared with enrolled students.",
      material
    });
  } catch (error) {
    cleanup();
    console.error("Material upload:", error);
    res.status(500).json({
      success: false,
      message: "Unable to save material."
    });
  }
};

exports.getFile = async (req, res) => {
  const material = await prisma.material.findUnique({
    where: { id: req.params.id },
    include: {
      course: {
        include: {
          enrolments: {
            where: { studentId: req.user.id }
          }
        }
      }
    }
  });

  if (!material) {
    return res.status(404).json({
      success: false,
      message: "Material not found."
    });
  }

  const allowed =
    (req.user.role === "STUDENT" &&
      material.course.enrolments.length > 0) ||
    (req.user.role === "INSTRUCTOR" &&
      material.instructorId === req.user.id);

  if (!allowed) {
    return res.status(403).json({
      success: false,
      message: "You cannot access this material."
    });
  }

  const filePath = path.resolve(
    __dirname,
    "../uploads/materials",
    path.basename(material.storageKey)
  );

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({
      success: false,
      message: "File is unavailable."
    });
  }

  res.sendFile(filePath);
};

exports.getStudentMaterials = async (req, res) => {
  try {
    if (req.user.role !== "STUDENT") {
      return res.status(403).json({
        success: false,
        message: "Student access required."
      });
    }

    const materials = await prisma.material.findMany({
      where: {
        course: {
          enrolments: {
            some: { studentId: req.user.id }
          }
        }
      },
      select: {
        id: true,
        title: true,
        description: true,
        type: true,
        courseId: true,
        createdAt: true,
        course: {
          select: { title: true }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    res.json({ success: true, materials });
  } catch (error) {
    console.error("Student materials:", error);
    res.status(500).json({
      success: false,
      message: "Unable to load learning materials."
    });
  }
};
