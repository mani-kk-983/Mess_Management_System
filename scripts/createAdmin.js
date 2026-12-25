const path = require("path");
const mongoose = require("mongoose");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
const Admin = require("../models/Admin");

const username = (process.env.ADMIN_USERNAME || "admin").trim();
const password = process.env.ADMIN_PASSWORD;

if (!process.env.MONGO_URI) {
  console.error("Missing MONGO_URI in environment/.env");
  process.exit(1);
}

if (!password) {
  console.error("Set ADMIN_PASSWORD before running scripts/createAdmin.js");
  console.error("Example: ADMIN_USERNAME=admin ADMIN_PASSWORD='your-strong-password' node scripts/createAdmin.js");
  process.exit(1);
}

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const existing = await Admin.findOne({ username });
    if (existing) {
      console.log(`Admin '${username}' already exists.`);
    } else {
      const admin = new Admin({ username, password });
      await admin.save();
      console.log(`Admin '${username}' created.`);
    }
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error("Failed to create admin:", err);
    process.exit(1);
  }
})();
