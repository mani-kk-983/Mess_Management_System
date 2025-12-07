// run: node scripts/createStaff.js
const mongoose = require("mongoose");
const Staff = require("../models/Staff");
require("dotenv").config();

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to DB");

    const staff = new Staff({
      username: "staff1",
      name: "Scanner Operator",
      password: "staff@123"
    });

    await staff.save();

    console.log("Staff Created Successfully:");
    console.log("Username:", staff.username);
    console.log("Password: staff@123 (hashed in DB)");

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
