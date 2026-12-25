const express = require("express");
const crypto = require("crypto");
const prisma = require("../config/database");

const {
  authenticate,
  adminOnly
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use((req, res, next) => {
  if (req.method === "GET" && req.path === "/mine") {
    return require("../middleware/authMiddleware")
      .interviewAuthenticate(req, res, next);
  }

  return authenticate(req, res, next);
});

// Admin: list eligible interview participants
router.get("/participants", adminOnly, async (req, res) => {
  const participants = await prisma.user.findMany({
    where: {
      role: { in: ["STUDENT", "INSTRUCTOR"] },
      OR: [
        { role: "STUDENT", approval: "APPROVED" },
        { role: "INSTRUCTOR", approval: { in: ["PENDING", "APPROVED"] } }
      ]
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      role: true
    },
    orderBy: { fullName: "asc" }
  });

  res.json({ success: true, participants });
});

// Student or instructor: retrieve own invitations
router.get("/mine", async (req, res) => {
  if (!["STUDENT", "INSTRUCTOR"].includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: "Student or instructor access required."
    });
  }

  const interviews = await prisma.interview.findMany({
    where: { participantId: req.user.id },
    select: {
      id: true,
      title: true,
      description: true,
      scheduledAt: true,
      duration: true,
      meetingUrl: true,
      status: true
    },
    orderBy: { scheduledAt: "asc" }
  });

  res.json({ success: true, interviews });
});

// Admin: list all interviews
router.get("/", adminOnly, async (req, res) => {
  const interviews = await prisma.interview.findMany({
    include: {
      participant: {
        select: {
          id: true,
          fullName: true,
          email: true,
          role: true
        }
      }
    },
    orderBy: { scheduledAt: "desc" }
  });

  res.json({ success: true, interviews });
});

// Admin: schedule interview
router.post("/", adminOnly, async (req, res) => {
  const {
    title,
    description,
    participantId,
    scheduledAt,
    duration
  } = req.body;

  const date = new Date(scheduledAt);
  const minutes = Number(duration || 30);

  if (
    typeof title !== "string" ||
    !title.trim() ||
    !participantId ||
    !scheduledAt ||
    Number.isNaN(date.getTime()) ||
    !Number.isInteger(minutes) ||
    minutes < 1 ||
    minutes > 480
  ) {
    return res.status(400).json({
      success: false,
      message: "Enter valid interview details."
    });
  }

  const participant = await prisma.user.findFirst({
    where: {
      id: participantId,
      role: { in: ["STUDENT", "INSTRUCTOR"] },
      OR: [
        { role: "STUDENT", approval: "APPROVED" },
        { role: "INSTRUCTOR", approval: { in: ["PENDING", "APPROVED"] } }
      ]
    }
  });

  if (!participant) {
    return res.status(404).json({
      success: false,
      message: "Approved participant not found."
    });
  }

  const room = "GEAGLE-Interview-" + crypto.randomUUID();

  const interview = await prisma.interview.create({
    data: {
      title: title.trim(),
      description: description || null,
      participantId,
      adminId: req.user.id,
      scheduledAt: date,
      duration: minutes,
      meetingUrl: "https://meet.jit.si/" + room,
      status: "SCHEDULED"
    }
  });

  res.status(201).json({
    success: true,
    message: "Interview scheduled successfully.",
    interview
  });
});

// Admin: update interview
router.patch("/:id", adminOnly, async (req, res) => {
  const existing = await prisma.interview.findUnique({
    where: { id: req.params.id }
  });

  if (!existing) {
    return res.status(404).json({
      success: false,
      message: "Interview not found."
    });
  }

  const { scheduledAt, duration, status, notes, result } = req.body;
  const data = {};

  if (scheduledAt !== undefined) {
    const date = new Date(scheduledAt);

    if (!scheduledAt || Number.isNaN(date.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview date."
      });
    }

    data.scheduledAt = date;
  }

  if (duration !== undefined) {
    const minutes = Number(duration);

    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 480) {
      return res.status(400).json({
        success: false,
        message: "Invalid duration."
      });
    }

    data.duration = minutes;
  }

  if (status !== undefined) {
    const allowed = [
      "SCHEDULED",
      "COMPLETED",
      "CANCELLED",
      "PASSED",
      "FAILED"
    ];

    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview status."
      });
    }

    data.status = status;
  }

  if (notes !== undefined) data.notes = notes;
  if (result !== undefined) data.result = result;

  const interview = await prisma.interview.update({
    where: { id: req.params.id },
    data
  });

  res.json({
    success: true,
    message: "Interview updated successfully.",
    interview
  });
});

module.exports = router;