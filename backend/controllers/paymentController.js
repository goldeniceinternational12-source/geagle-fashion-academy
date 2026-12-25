const prisma = require("../config/database");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const receiptDir = path.join(__dirname, "../uploads/payment-receipts");

fs.mkdirSync(receiptDir, { recursive: true });

const paymentInclude = {
  course: { select: { id: true, title: true, price: true } },
  student: { select: { id: true, fullName: true, email: true } }
};

exports.getSettings = async (req, res) => {
  const settings = await prisma.paymentSettings.findUnique({
    where: { id: "default" }
  });

  return res.json({ success: true, settings });
};

exports.saveSettings = async (req, res) => {
  const bankName = String(req.body.bankName || "").trim();
  const accountName = String(req.body.accountName || "").trim();
  const accountNumber = String(req.body.accountNumber || "").trim();

  if (!bankName || !accountName || !/^\d{10}$/.test(accountNumber)) {
    return res.status(400).json({
      success: false,
      message: "Enter the bank name, account name and valid 10-digit account number."
    });
  }

  const settings = await prisma.paymentSettings.upsert({
    where: { id: "default" },
    update: { bankName, accountName, accountNumber },
    create: { id: "default", bankName, accountName, accountNumber }
  });

  return res.json({
    success: true,
    message: "Bank details saved successfully.",
    settings
  });
};

exports.getStudentPayments = async (req, res) => {
  const payments = await prisma.payment.findMany({
    where: { studentId: req.user.id },
    include: paymentInclude,
    orderBy: { createdAt: "desc" }
  });

  return res.json({ success: true, payments });
};

exports.submitPayment = async (req, res) => {
  const courseId = String(req.body.courseId || "").trim();
  const reference = String(req.body.reference || "").trim();

  if (!courseId || !reference || !req.file) {
    return res.status(400).json({
      success: false,
      message: "Select a course, enter the transfer reference and upload a receipt."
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

  const settings = await prisma.paymentSettings.findUnique({
    where: { id: "default" }
  });

  if (!settings) {
    return res.status(400).json({
      success: false,
      message: "The administrator has not configured bank details."
    });
  }

  const existing = await prisma.payment.findFirst({
    where: {
      studentId: req.user.id,
      courseId,
      status: { in: ["PENDING", "VERIFIED"] }
    }
  });

  if (existing) {
    return res.status(409).json({
      success: false,
      message: "A pending or verified payment already exists for this course."
    });
  }

  const extensions = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "application/pdf": ".pdf"
  };

  const ext = extensions[req.file.mimetype];

  if (!ext) {
    return res.status(400).json({
      success: false,
      message: "Only JPG, PNG and PDF receipts are allowed."
    });
  }

  const receiptKey = crypto.randomUUID() + ext;
  const receiptPath = path.join(receiptDir, receiptKey);

  fs.writeFileSync(receiptPath, req.file.buffer);

  try {
    const payment = await prisma.payment.create({
      data: {
        studentId: req.user.id,
        courseId,
        amount: course.price,
        reference,
        receiptKey,
        receiptMimeType: req.file.mimetype,
        status: "PENDING"
      },
      include: paymentInclude
    });

    return res.status(201).json({
      success: true,
      message: "Payment receipt submitted for verification.",
      payment
    });
  } catch (error) {
    fs.unlinkSync(receiptPath);
    throw error;
  }
};

exports.getAllPayments = async (req, res) => {
  const payments = await prisma.payment.findMany({
    include: paymentInclude,
    orderBy: { createdAt: "desc" }
  });

  return res.json({ success: true, payments });
};

exports.reviewPayment = async (req, res) => {
  const { id } = req.params;
  const { status, rejectionReason } = req.body;

  if (!["VERIFIED", "REJECTED"].includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid payment status."
    });
  }

  if (status === "REJECTED" && !String(rejectionReason || "").trim()) {
    return res.status(400).json({
      success: false,
      message: "Enter a reason for rejecting this payment."
    });
  }

  const result = await prisma.payment.updateMany({
    where: { id, status: "PENDING" },
    data: {
      status,
      verifiedAt: status === "VERIFIED" ? new Date() : null,
      rejectionReason: status === "REJECTED"
        ? String(rejectionReason).trim()
        : null
    }
  });

  if (!result.count) {
    return res.status(409).json({
      success: false,
      message: "Payment not found or already reviewed."
    });
  }

  return res.json({
    success: true,
    message: "Payment " + status.toLowerCase() + " successfully."
  });
};

exports.viewReceipt = async (req, res) => {
  const payment = await prisma.payment.findUnique({
    where: { id: req.params.id }
  });

  if (!payment || !payment.receiptKey) {
    return res.status(404).json({
      success: false,
      message: "Receipt not found."
    });
  }

  if (req.user.role !== "ADMIN" && payment.studentId !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: "Access denied."
    });
  }

  const filePath = path.join(receiptDir, path.basename(payment.receiptKey));

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({
      success: false,
      message: "Receipt file is unavailable."
    });
  }

  res.setHeader("Content-Type", payment.receiptMimeType || "application/octet-stream");
  res.setHeader("Content-Disposition", "inline");
  res.setHeader("Cache-Control", "no-store");
  return res.sendFile(filePath);
};