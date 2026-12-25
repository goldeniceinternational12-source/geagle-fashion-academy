const jwt = require("jsonwebtoken");
const prisma = require("../config/database");

exports.authenticate = async (req, res, next) => {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Authentication required."
    });
  }

  try {
    const token = authorization.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      { algorithms: ["HS256"] }
    );

    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        role: true,
        approval: true
      }
    });

    if (!user || user.approval !== "APPROVED") {
      return res.status(403).json({
        success: false,
        message: "Account access denied."
      });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired session."
    });
  }
};

exports.adminOnly = (req, res, next) => {
  if (req.user?.role !== "ADMIN") {
    return res.status(403).json({
      success: false,
      message: "Administrator access required."
    });
  }

  next();
};

exports.studentOnly = (req, res, next) => {
  if (req.user?.role !== "STUDENT") {
    return res.status(403).json({
      success: false,
      message: "Student access required."
    });
  }

  next();
};

exports.instructorOnly = (req, res, next) => {
  if (req.user?.role !== "INSTRUCTOR") {
    return res.status(403).json({
      success: false,
      message: "Instructor access required."
    });
  }

  next();
};

exports.interviewAuthenticate = async (req, res, next) => {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Please log in first."
    });
  }

  try {
    const token = authorization.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"]
    });

    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        approval: true
      }
    });

    const allowed = user && (
      user.approval === "APPROVED" ||
      (user.role === "INSTRUCTOR" && user.approval === "PENDING")
    );

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "Interview access denied."
      });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Session expired. Please log in again."
    });
  }
};