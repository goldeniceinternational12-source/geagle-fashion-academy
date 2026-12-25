
const prisma = require("../config/database");

const {
  createPrivateUpload,
  verifyPrivateUpload,
  streamPrivateBlob,
  deletePrivateBlob
} = require("../utils/blobStorage");

const MAX_RECEIPT_SIZE = 5 * 1024 * 1024;

const paymentInclude = {
  course: { select: { id: true, title: true, price: true } },
  student: { select: { id: true, fullName: true, email: true } }
};

async function checkPaymentEligibility(studentId, courseId) {
  const course = await prisma.course.findUnique({
    where: { id: courseId }
  });

  if (!course) {
    throw new Error("Course not found.");
  }

  const settings = await prisma.paymentSettings.findUnique({
    where: { id: "default" }
  });

  if (!settings) {
    throw new Error("The administrator has not configured bank details.");
  }

  const existing = await prisma.payment.findFirst({
    where: {
      studentId,
      courseId,
      status: { in: ["PENDING", "VERIFIED"] }
    }
  });

  if (existing) {
    throw new Error(
      "A pending or verified payment already exists for this course."
    );
  }

  return course;
}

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

exports.createReceiptUploadUrl = async (req, res) => {
  const courseId = String(req.body.courseId || "").trim();
  const reference = String(req.body.reference || "").trim();
  const contentType = String(req.body.contentType || "");
  const size = Number(req.body.size);

  if (!courseId || !reference) {
    return res.status(400).json({
      success: false,
      message: "Select a course and enter the transfer reference."
    });
  }

  if (!["image/jpeg", "image/png", "application/pdf"].includes(contentType)) {
    return res.status(400).json({
      success: false,
      message: "Only JPG, PNG and PDF receipts are allowed."
    });
  }

  try {
    await checkPaymentEligibility(req.user.id, courseId);

    const upload = await createPrivateUpload({
      folder: "receipts",
      userId: req.user.id,
      purpose: "payment-receipt",
      contentType,
      fileSize: size,
      maxSize: MAX_RECEIPT_SIZE,
      claims: {
        role: "STUDENT",
        courseId,
        reference
      }
    });

    return res.json({
      success: true,
      ...upload
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Unable to prepare receipt upload."
    });
  }
};

exports.completeReceiptUpload = async (req, res) => {
  let pathname;

  try {
    const { payload } = await verifyPrivateUpload(
      req.body.uploadIntent,
      req.user.id,
      "payment-receipt"
    );

    pathname = payload.pathname;

    if (req.user.role !== "STUDENT") {
      await deletePrivateBlob(pathname);

      return res.status(403).json({
        success: false,
        message: "Student access required."
      });
    }

    const course = await checkPaymentEligibility(
      req.user.id,
      payload.courseId
    );

    const payment = await prisma.payment.create({
      data: {
        studentId: req.user.id,
        courseId: payload.courseId,
        amount: course.price,
        reference: payload.reference,
        receiptKey: pathname,
        receiptMimeType: payload.contentType,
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
    if (pathname) await deletePrivateBlob(pathname);

    console.error("Payment receipt:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to submit payment receipt."
    });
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

  try {
    await streamPrivateBlob(
      payment.receiptKey,
      res,
      payment.receiptMimeType
    );
  } catch (error) {
    console.error("Receipt retrieval:", error);

    if (!res.headersSent) {
      return res.status(404).json({
        success: false,
        message: "Receipt file is unavailable."
      });
    }
  }
};
