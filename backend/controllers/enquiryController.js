const prisma = require("../config/database");

// Public: Submit a new customer enquiry
exports.createEnquiry = async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (
      !name?.trim() ||
      !email?.trim() ||
      !message?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide your name, email and message."
      });
    }

    const enquiry = await prisma.enquiry.create({
      data: {
        name: name.trim(),
        email: email.trim(),
        phone: phone?.trim() || null,
        subject: subject?.trim() || null,
        message: message.trim()
      }
    });

    return res.status(201).json({
      success: true,
      message: "Your enquiry has been submitted successfully.",
      enquiry
    });
  } catch (error) {
    console.error("Create enquiry:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to submit your enquiry. Please try again."
    });
  }
};

// Admin: Get all enquiries
exports.getEnquiries = async (req, res) => {
  try {
    const enquiries = await prisma.enquiry.findMany({
      orderBy: { createdAt: "desc" }
    });

    return res.json({ success: true, enquiries });
  } catch (error) {
    console.error("Get enquiries:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load enquiries."
    });
  }
};

// Admin: Resolve or reopen an enquiry
exports.updateEnquiry = async (req, res) => {
  try {
    const { id } = req.params;
    const { resolved } = req.body;

    if (typeof resolved !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "A valid enquiry status is required."
      });
    }

    const existing = await prisma.enquiry.findUnique({
      where: { id }
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found."
      });
    }

    const enquiry = await prisma.enquiry.update({
      where: { id },
      data: { resolved }
    });

    return res.json({
      success: true,
      message: "Enquiry updated successfully.",
      enquiry
    });
  } catch (error) {
    console.error("Update enquiry:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update enquiry."
    });
  }
};
