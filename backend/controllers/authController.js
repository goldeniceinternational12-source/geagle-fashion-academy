const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { z } = require("zod");
const prisma = require("../config/database");

const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8).max(72),
  phone: z.string().optional(),
  specialisation: z.string().trim().max(100).optional(),
  experience: z.coerce.number().int().min(0).max(80).optional()
});

const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1)
});

function publicUser(user) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role,
    approval: user.approval
  };
}

async function register(req, res, role) {
  const result = registerSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Please provide valid registration details."
    });
  }

  const { fullName, email, password, phone, specialisation, experience } = result.data;

  const existing = await prisma.user.findUnique({
    where: { email }
  });

  if (existing) {
    return res.status(409).json({
      success: false,
      message: "Email already registered."
    });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      fullName,
      email,
      passwordHash,
      specialisation: role === "INSTRUCTOR" ? specialisation : undefined,
      experience: role === "INSTRUCTOR" ? experience : undefined,
      phone,
      role,
      approval: role === "STUDENT"
        ? "APPROVED"
        : "PENDING"
    }
  });

  return res.status(201).json({
    success: true,
    message: role === "INSTRUCTOR"
      ? "Registration submitted for administrator approval."
      : "Student registration successful.",
    user: publicUser(user)
  });
}

exports.registerStudent = (req, res) =>
  register(req, res, "STUDENT");

exports.registerInstructor = (req, res) =>
  register(req, res, "INSTRUCTOR");

exports.login = async (req, res) => {
  const result = loginSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Enter a valid email and password."
    });
  }

  const { email, password } = result.data;

  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password."
    });
  }

  if (user.approval !== "APPROVED" && !(user.role === "INSTRUCTOR" && user.approval === "PENDING")) {
    return res.status(403).json({
      success: false,
      message: "Your account has not been approved."
    });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      success: false,
      message: "Server configuration error."
    });
  }

  const token = jwt.sign(
    { sub: user.id },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  return res.json({
    success: true,
    message: "Login successful.",
    token,
    user: publicUser(user)
  });
};
exports.changeAdminPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      typeof confirmPassword !== "string" ||
      !currentPassword || !newPassword || !confirmPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all password fields."
      });
    }

    if (newPassword.length < 8 || Buffer.byteLength(newPassword, "utf8") > 72) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 8 characters and no more than 72 bytes."
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "New passwords do not match."
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id }
    });

    if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect."
      });
    }

    if (await bcrypt.compare(newPassword, user.passwordHash)) {
      return res.status(400).json({
        success: false,
        message: "Choose a different new password."
      });
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash }
    });

    return res.json({
      success: true,
      message: "Password changed successfully."
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to change password. Please try again."
    });
  }
};