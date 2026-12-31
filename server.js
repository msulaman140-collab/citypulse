/* =========================================================
   CITY PULSE — LAYYAH COMPLAINT SYSTEM
   Express entry point
   ========================================================= */

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const mongoose = require("mongoose");

const connectDB = require("./config/db");
const authRoutes = require("./routes/auth");
const complaintRoutes = require("./routes/complaints");
const adminRoutes = require("./routes/admin");

const app = express();
const PORT = process.env.PORT || 5000;

/* ---------- CORE MIDDLEWARE ---------- */
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* ---------- STATIC FILES ---------- */
// Serve uploaded images
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
// Serve frontend (so you can open http://localhost:5000/ directly)
app.use(express.static(path.join(__dirname, "frontend")));

/* ---------- HEALTH CHECK ---------- */
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "City Pulse API",
    city: "Layyah",
    time: new Date().toISOString(),
  });
});

/* ---------- API ROUTES ---------- */
app.use("/api/auth", authRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/admin", adminRoutes);

/* ---------- 404 FOR UNKNOWN API ROUTES ---------- */
app.use("/api", (_req, res) => {
  res.status(404).json({ msg: "API route not found" });
});

/* ---------- GLOBAL ERROR HANDLER ---------- */
app.use((err, _req, res, _next) => {
  console.error("❌ Server Error:", err.message);
  if (err.name === "ValidationError") {
    return res.status(400).json({ msg: err.message });
  }
  if (err.code === 11000) {
    return res.status(400).json({ msg: "Duplicate field value entered" });
  }
  res.status(err.status || 500).json({
    msg: err.message || "Internal Server Error",
  });
});

/* ---------- START SERVER ---------- */
(async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`🚀 City Pulse server running on http://localhost:${PORT}`);
      console.log(`📁 Frontend available at http://localhost:${PORT}/`);
      console.log(`🔗 API base: http://localhost:${PORT}/api`);
    });
  } catch (err) {
    console.error("❌ Failed to start server:", err.message);
    process.exit(1);
  }
})();

/* ---------- GRACEFUL SHUTDOWN ---------- */
process.on("SIGINT", async () => {
  console.log("\n🛑 Shutting down gracefully...");
  await mongoose.disconnect();
  process.exit(0);
});