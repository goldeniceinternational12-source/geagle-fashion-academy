require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");

// API routes
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const studentRoutes = require("./routes/studentRoutes");

const app = express();

// ===============================
// SECURITY MIDDLEWARE
// ===============================

app.use(helmet());

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://127.0.0.1:3002",
  credentials: true
}));

// ===============================
// BODY PARSER
// ===============================

app.use(express.json({ limit: "1mb" }));

app.use(express.urlencoded({
  extended: true
}));

app.use(cookieParser());

// ===============================
// HOME ROUTE
// ===============================

app.get("/", (req, res) => {
  res.json({
    message: "G'EAGLE Fashion Academy API",
    status: "running"
  });
});

// ===============================
// HEALTH CHECK
// ===============================

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Backend server is running"
  });
});

// ===============================
// AUTHENTICATION ROUTES
// ===============================

app.use("/api/auth", authRoutes);

// ===============================
// ADMINISTRATOR ROUTES
// ===============================

app.use("/api/admin", adminRoutes);
app.use("/api/materials", require("./routes/materialRoutes"));
app.use("/api/student", studentRoutes);
app.use("/api/instructor", require("./routes/instructorRoutes"));
app.use("/api/payments", require("./routes/paymentRoutes"));
app.use("/api/interviews", require("./routes/interviewRoutes"));

// ===============================
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/enquiries", require("./routes/enquiryRoutes"));

// 404 NOT FOUND
// ===============================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

// ===============================
// GLOBAL ERROR HANDLER
// ===============================

app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  console.error(err.message);

  res.status(500).json({
    success: false,
    message: "Internal server error"
  });
});

// ===============================
// EXPORT APPLICATION
// ===============================

module.exports = app;

// ===============================
// LOCAL SERVER
// ===============================

if (require.main === module) {
  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
  });
}
