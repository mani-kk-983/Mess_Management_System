const path = require("path");
const mongoose = require("mongoose");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
const Staff = require("../models/Staff");

const username = (process.env.STAFF_USERNAME || "staff1").trim();
const name = (process.env.STAFF_NAME || "Scanner Operator").trim();
const password = process.env.STAFF_PASSWORD;

if (!process.env.MONGO_URI) {
  console.error("Missing MONGO_URI in environment/.env");
  process.exit(1);
}

if (!password) {
  console.error("Set STAFF_PASSWORD before running scripts/createStaff.js");
  console.error("Example: STAFF_USERNAME=staff1 STAFF_NAME='Scanner Operator' STAFF_PASSWORD='your-strong-password' node scripts/createStaff.js");
  process.exit(1);
}

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to DB");

    const existing = await Staff.findOne({ username });
    if (existing) {
      console.log(`Staff '${username}' already exists.`);
    } else {
      const staff = new Staff({ username, name, password });
      await staff.save();
      console.log("Staff created successfully:", staff.username);
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error("Failed to create staff:", err);
    process.exit(1);
  }
})();
