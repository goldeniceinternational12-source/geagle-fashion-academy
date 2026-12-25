
const prisma = require("../config/database");

const {
  createPrivateUpload,
  verifyPrivateUpload,
  streamPrivateBlob,
  deletePrivateBlob
} = require("../utils/blobStorage");

const MAX_SIZE = 100 * 1024 * 1024;

const getMaterialType = (mime) => {
  if (mime.startsWith("image/")) return "IMAGE";
  if (mime === "application/pdf") return "PDF";
  if (mime.startsWith("video/")) return "VIDEO";
  return null;
};

exports.getCourses = async (req, res) => {
  const courses = await prisma.course.findMany({
    where: { instructorId: req.user.id },
    select: {
      id: true,
      title: true,
      description: true
    }
  });

  return res.json({ success: true, courses });
};

exports.createUploadUrl = async (req, res) => {
  const {
    title,
    courseId,
    description,
    contentType,
    size
  } = req.body;

  if (!title?.trim() || !courseId) {
    return res.status(400).json({
      success: false,
      message: "Material title and course are required."
    });
  }

  const type = getMaterialType(String(contentType || ""));

  if (!type) {
    return res.status(400).json({
      success: false,
      message: "Only supported pictures, PDFs and videos are allowed."
    });
  }

  const course = await prisma.course.findFirst({
    where: {
      id: courseId,
      instructorId: req.user.id
    }
  });

  if (!course) {
    return res.status(403).json({
      success: false,
      message: "This course is not assigned to you."
    });
  }

  try {
    const upload = await createPrivateUpload({
      folder: "materials",
      userId: req.user.id,
      purpose: "academy-material",
      contentType,
      fileSize: Number(size),
      maxSize: MAX_SIZE,
      claims: {
        role: "INSTRUCTOR",
        courseId,
        title: title.trim(),
        description: String(description || "").trim(),
        type
      }
    });

    return res.json({
      success: true,
      ...upload
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Unable to prepare material upload."
    });
  }
};

exports.completeUpload = async (req, res) => {
  let pathname;

  try {
    const { payload, blob } = await verifyPrivateUpload(
      req.body.uploadIntent,
      req.user.id,
      "academy-material"
    );

    pathname = payload.pathname;

    if (req.user.role !== "INSTRUCTOR") {
      await deletePrivateBlob(pathname);

      return res.status(403).json({
        success: false,
        message: "Instructor access required."
      });
    }

    const course = await prisma.course.findFirst({
      where: {
        id: payload.courseId,
        instructorId: req.user.id
      }
    });

    if (!course) {
      await deletePrivateBlob(pathname);

      return res.status(403).json({
        success: false,
        message: "This course is not assigned to you."
      });
    }

    const material = await prisma.material.create({
      data: {
        title: payload.title,
        description: payload.description || null,
        courseId: payload.courseId,
        instructorId: req.user.id,
        type: payload.type,
        storageKey: pathname
      }
    });

    return res.status(201).json({
      success: true,
      message: "Material shared with enrolled students.",
      material
    });
  } catch (error) {
    if (pathname) await deletePrivateBlob(pathname);

    console.error("Material completion:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to save material."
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

  try {
    await streamPrivateBlob(
      material.storageKey,
      res,
      "application/octet-stream"
    );
  } catch (error) {
    console.error("Material file:", error);

    if (!res.headersSent) {
      return res.status(404).json({
        success: false,
        message: "File is unavailable."
      });
    }
  }
};

exports.getStudentMaterials = async (req, res) => {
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

  return res.json({ success: true, materials });
};
