const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");

const Staff = require("../models/Staff");
const Student = require("../models/Student");
const MealLog = require("../models/MealLog");
const Transaction = require("../models/Transaction");
const { mealPrices, getStartOfDayInTimezone } = require("../services/configService");
const { ensureLoggedIn, ensureStaff } = require("../middlewares/auth");

const VALID_MEALS = Object.keys(mealPrices);
const AUTO_DEDUCT = true;

// ---------------------
// LOGIN PAGE
// ---------------------
router.get("/login", (req, res) => {
  res.render("staff/login", { error: null });
});

// ---------------------
// LOGIN POST
// ---------------------
router.post("/login", async (req, res) => {
  try {
    const username = (req.body.username || "").trim();
    const password = req.body.password || "";

    if (!username || !password) {
      return res.render("staff/login", { error: "Username and password are required" });
    }

    const staff = await Staff.findOne({ username });
    if (!staff) return res.render("staff/login", { error: "User not found" });

    const ok = await staff.comparePassword(password);
    if (!ok) return res.render("staff/login", { error: "Invalid credentials" });

    req.session.user = {
      id: staff._id,
      role: "staff",
      name: staff.name
    };

    req.session.save(() => res.redirect("/staff/dashboard"));
  } catch (err) {
    console.error("Staff login error:", err);
    res.status(500).render("staff/login", { error: "Server error" });
  }
});

// ---------------------
// STAFF DASHBOARD
// ---------------------
router.get("/dashboard", ensureStaff, (req, res) => {
  res.render("staff/dashboard", {
    staffName: req.session.user.name
  });
});

// ---------------------
// STAFF QR SCANNER PAGE
// ---------------------
router.get("/scan", ensureLoggedIn, ensureStaff, (req, res) => {
  res.render("staff/scan", {
    staffName: req.session.user.name
  });
});

// ---------------------
// SCAN API -> MealLog System
// ---------------------
router.post("/scan/record", async (req, res) => {
  if (!req.session || !req.session.user || req.session.user.role !== "staff") {
    return res.status(401).json({ ok: false, msg: "Staff login required" });
  }

  try {
    const { qrText, mealType } = req.body;

    if (!qrText) {
      return res.status(400).json({ ok: false, msg: "QR text missing" });
    }

    let usn = null;
    const meal = (mealType || "").trim().toLowerCase();

    try {
      const parsed = JSON.parse(qrText);
      if (parsed && parsed.usn) usn = String(parsed.usn).trim();
      if (!usn && parsed && parsed.studentId && mongoose.isValidObjectId(parsed.studentId)) {
        const s = await Student.findById(parsed.studentId);
        if (s) usn = s.usn;
      }
    } catch {
      usn = String(qrText).trim();
    }

    if (!usn) {
      return res.status(400).json({ ok: false, msg: "Invalid QR. No USN detected." });
    }

    if (!VALID_MEALS.includes(meal)) {
      return res.status(400).json({ ok: false, msg: "Invalid meal type." });
    }

    const student = await Student.findOne({ usn });
    if (!student) {
      return res.status(404).json({ ok: false, msg: `Student not found (${usn})` });
    }

    const start = getStartOfDayInTimezone();
    const exists = await MealLog.findOne({
      studentId: student._id,
      mealType: meal,
      time: { $gte: start }
    });

    if (exists) {
      return res.status(409).json({
        ok: false,
        msg: `${student.name} already had ${meal} today`
      });
    }

    const price = mealPrices[meal] || 0;
    let deducted = false;
    let balance = student.balance || 0;

    if (AUTO_DEDUCT && price > 0) {
      const updatedStudent = await Student.findOneAndUpdate(
        { _id: student._id, balance: { $gte: price } },
        { $inc: { balance: -price } },
        { new: true }
      );

      if (!updatedStudent) {
        return res.status(402).json({
          ok: false,
          msg: `Insufficient balance for ${student.name} (Bal ₹${balance}, Need ₹${price})`
        });
      }

      balance = updatedStudent.balance;
      deducted = true;
    }

    await MealLog.create({
      studentId: student._id,
      usn: student.usn,
      mealType: meal,
      priceDeducted: deducted ? price : 0,
      time: new Date()
    });

    if (deducted) {
      await Transaction.create({
        studentId: student._id,
        type: "debit",
        amount: price,
        description: `Meal: ${meal}`
      });
    }

    return res.json({
      ok: true,
      msg: `Marked ${meal} for ${student.name}`,
      deducted,
      deductedAmount: deducted ? price : 0,
      balance
    });
  } catch (err) {
    console.error("STAFF SCAN ERROR:", err);
    res.status(500).json({ ok: false, msg: "Server error" });
  }
});

// ---------------------
// LOGOUT
// ---------------------
router.get("/logout", (req, res) => {
  req.session.destroy(() => res.redirect("/"));
});

module.exports = router;
