require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const { User } = require("./models");

(async () => {
  try {
    await connectDB();

    const email = (process.env.ADMIN_EMAIL || "admin@citypulse.layyah").toLowerCase();
    const password = process.env.ADMIN_PASSWORD || "admin12345";
    const name = process.env.ADMIN_NAME || "City Pulse Admin";

    // Delete any existing admin with this email (fixes broken/plain-text records)
    const deleted = await User.deleteOne({ email });
    if (deleted.deletedCount) {
      console.log("🗑️  Deleted old admin record:", email);
    }

    // Create a fresh admin (password will be auto-hashed by User.js pre-save hook)
    const admin = await User.create({
      name,
      email,
      password,
      role: "admin",
      department: "Municipal Administration",
    });

    console.log("✅ Fresh admin created:");
    console.log("   Email   :", admin.email);
    console.log("   Password:", password);
    console.log("   Role    :", admin.role);
    console.log("   Hash    :", admin.password.slice(0, 20) + "...");

    await mongoose.disconnect();
    console.log("✅ Done. Log in at http://localhost:5000/admin.html");
  } catch (err) {
    console.error("❌ Seed failed:", err.message);
    process.exit(1);
  }
})();