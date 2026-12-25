const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");

const Admin = require("../models/Admin");
const Student = require("../models/Student");
const MealLog = require("../models/MealLog");
const RechargeHistory = require("../models/RechargeHistory");
const Transaction = require("../models/Transaction");

const adminCtrl = require("../controllers/adminController");
const reports = require("../services/reportService");
const { sendEmail, isEmailConfigured } = require("../services/emailService");
const { escapeHtml } = require("../utils/escapeHtml");
const {
  getCurrentMealWindow,
  getStartOfDayInTimezone
} = require("../services/configService");
const { ensureLoggedIn, requireRole } = require("../middlewares/auth");

// -------------------------------------------
// ACCESS CONTROL
// -------------------------------------------
const allowAdminOrStaff = (req, res, next) => {
  if (!req.session || !req.session.user) {
    if (req.headers.accept && req.headers.accept.includes("application/json")) {
      return res.status(401).json({ success: false, message: "Authentication required" });
    }
    return res.redirect("/staff/login");
  }

  if (req.session.user.role === "admin" || req.session.user.role === "staff") {
    return next();
  }
  return res.status(403).send("Forbidden");
};

// -------------------------------------------
// LOGIN
// -------------------------------------------
router.get("/login", (req, res) => {
  res.render("admin/login", { error: null });
});

router.post("/login", async (req, res) => {
  try {
    const username = (req.body.username || "").trim();
    const password = req.body.password || "";

    if (!username || !password) {
      return res.render("admin/login", { error: "Username and password are required!" });
    }

    const admin = await Admin.findOne({ username });
    if (!admin) {
      return res.render("admin/login", { error: "Admin not found!" });
    }

    const match = await bcrypt.compare(password, admin.password);
    if (!match) {
      return res.render("admin/login", { error: "Incorrect password!" });
    }

    req.session.user = {
      id: admin._id,
      role: "admin",
      name: admin.username
    };

    req.session.save(() => res.redirect("/admin/dashboard"));
  } catch (err) {
    console.error("Admin login error:", err);
    res.status(500).render("admin/login", { error: "Server error. Please try again." });
  }
});

router.get("/logout", (req, res) => {
  req.session.destroy(() => res.redirect("/"));
});

// -------------------------------------------
// DASHBOARD (MealLog Powered)
// -------------------------------------------
router.get("/dashboard", ensureLoggedIn, requireRole("admin"), adminCtrl.dashboard);

// -------------------------------------------
// STUDENT CRUD
// -------------------------------------------
router.get("/students", ensureLoggedIn, requireRole("admin"), adminCtrl.studentList);
router.get("/students/new", ensureLoggedIn, requireRole("admin"), adminCtrl.studentNewForm);
router.post("/students", ensureLoggedIn, requireRole("admin"), adminCtrl.studentCreate);
router.get("/students/:id/edit", ensureLoggedIn, requireRole("admin"), adminCtrl.studentEditForm);
router.post("/students/:id", ensureLoggedIn, requireRole("admin"), adminCtrl.studentUpdate);
router.post("/students/:id/delete", ensureLoggedIn, requireRole("admin"), adminCtrl.studentDelete);
router.get("/students/:id/topup", ensureLoggedIn, requireRole("admin"), adminCtrl.topUpForm);
router.post("/students/:id/topup", ensureLoggedIn, requireRole("admin"), adminCtrl.topUp);

// -------------------------------------------
// REPORT GENERATION
// -------------------------------------------
router.get("/student/:id/report.pdf", ensureLoggedIn, requireRole("admin"), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).send("Student not found");
    }
    await reports.generateStudentPdf(req.params.id, req.query.from, req.query.to, res);
  } catch (err) {
    next(err);
  }
});

router.get("/student/:id/report.xlsx", ensureLoggedIn, requireRole("admin"), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).send("Student not found");
    }
    await reports.generateStudentExcel(req.params.id, req.query.from, req.query.to, res);
  } catch (err) {
    next(err);
  }
});

// -------------------------------------------
// ADD STUDENT + EMAIL
// -------------------------------------------
router.get("/add-student", ensureLoggedIn, requireRole("admin"), (req, res) => {
  res.render("admin/addStudent", { success: null, error: null });
});

router.post("/add-student", ensureLoggedIn, requireRole("admin"), async (req, res) => {
  try {
    const usn = (req.body.usn || "").trim();
    const name = (req.body.name || "").trim();
    const email = (req.body.email || "").trim();
    const password = req.body.password || "";
    const phone = (req.body.phone || "").trim() || undefined;

    if (!usn || !name || !email || !password) {
      return res.status(400).render("admin/addStudent", {
        error: "USN, name, email, and password are required!",
        success: null
      });
    }

    if (await Student.findOne({ $or: [{ usn }, { email }] })) {
      return res.status(409).render("admin/addStudent", {
        error: "A student with that USN or email already exists!",
        success: null
      });
    }

    const student = new Student({ usn, name, email, password, phone });
    await student.save();

    if (email && isEmailConfigured()) {
      try {
        await sendEmail(
          email,
          "MMS Account Created",
          `
            <h2>Hello ${escapeHtml(name)},</h2>
            <p>Your MMS account is ready.</p>
            <p><strong>USN:</strong> ${escapeHtml(usn)}</p>
            <p><strong>Password:</strong> ${escapeHtml(password)}</p>
          `
        );
      } catch (emailErr) {
        console.error("Welcome email failed for", email, emailErr.message);
      }
    }

    res.redirect("/admin/students");
  } catch (err) {
    console.error("Add student error:", err);
    const errorMsg =
      err.code === 11000
        ? "A student with that USN, email, or phone already exists!"
        : "Server Error";
    res.status(500).render("admin/addStudent", { error: errorMsg, success: null });
  }
});

// -------------------------------------------
// QR SCANNER PAGE (Admin + Staff)
// -------------------------------------------
router.get("/scan", allowAdminOrStaff, (req, res) => {
  res.render("admin/scan");
});

// -------------------------------------------
// QR -> MEAL ENTRY API (Admin Scanner)
// -------------------------------------------
router.post("/meal-entry", allowAdminOrStaff, async (req, res) => {
  try {
    const raw = req.body.usn || req.body.qrText || "";
    if (!raw) {
      return res.status(400).json({ success: false, message: "Invalid QR scan!" });
    }

    let usn = null;
    try {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.usn) usn = String(parsed.usn).trim();
      if (!usn && parsed && parsed.studentId && mongoose.isValidObjectId(parsed.studentId)) {
        const s = await Student.findById(parsed.studentId);
        if (s) usn = s.usn;
      }
    } catch {
      usn = String(raw).trim();
    }

    if (!usn) {
      return res.status(400).json({ success: false, message: "Invalid QR scan!" });
    }

    const student = await Student.findOne({ usn });
    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found!" });
    }

    const mealInfo = getCurrentMealWindow();
    if (!mealInfo) {
      return res.status(400).json({ success: false, message: "Not a valid meal time!" });
    }
    const { mealType, price } = mealInfo;

    const start = getStartOfDayInTimezone();
    const existing = await MealLog.findOne({
      studentId: student._id,
      mealType,
      time: { $gte: start }
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: `Already taken ${mealType} today`
      });
    }

    // Atomically check balance and deduct to prevent negative balance/races
    const updatedStudent = await Student.findOneAndUpdate(
      { _id: student._id, balance: { $gte: price } },
      { $inc: { balance: -price } },
      { new: true }
    );

    if (!updatedStudent) {
      return res.status(402).json({
        success: false,
        message: `Insufficient balance for ${student.name} (Balance: ₹${student.balance}, Required: ₹${price})`
      });
    }

    await MealLog.create({
      studentId: student._id,
      usn: student.usn,
      mealType,
      priceDeducted: price,
      time: new Date()
    });

    await Transaction.create({
      studentId: student._id,
      type: "debit",
      amount: price,
      description: `Meal: ${mealType}`
    });

    res.json({
      success: true,
      message: `${mealType} recorded for ${student.name} — ₹${price} deducted (Bal: ₹${updatedStudent.balance})`,
      balance: updatedStudent.balance
    });
  } catch (err) {
    console.error("Meal entry error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// -------------------------------------------
// MEAL LOGS
// -------------------------------------------
router.get("/meal-logs", ensureLoggedIn, requireRole("admin"), async (req, res, next) => {
  try {
    const logs = await MealLog.find().sort({ time: -1 }).populate("studentId");
    res.render("admin/mealLogs", { logs });
  } catch (err) {
    next(err);
  }
});

// -------------------------------------------
// TODAY'S MEALS
// -------------------------------------------
router.get("/today-meals", allowAdminOrStaff, async (req, res, next) => {
  try {
    const start = getStartOfDayInTimezone();
    const logs = await MealLog.find({ time: { $gte: start } })
      .populate("studentId")
      .sort({ time: -1 });

    res.render("admin/todayMeals", { logs, count: logs.length });
  } catch (err) {
    next(err);
  }
});

// -------------------------------------------
// STUDENT REPORT
// -------------------------------------------
router.get("/student-report", ensureLoggedIn, requireRole("admin"), (req, res) => {
  res.render("admin/studentReportSearch", { error: null });
});

router.post("/student-report", ensureLoggedIn, requireRole("admin"), async (req, res, next) => {
  try {
    const usn = (req.body.usn || "").trim();
    if (!usn) {
      return res.render("admin/studentReportSearch", { error: "Please enter a USN!" });
    }

    const student = await Student.findOne({ usn });
    if (!student) {
      return res.render("admin/studentReportSearch", { error: "Student not found!" });
    }

    const logs = await MealLog.find({ studentId: student._id }).sort({ time: -1 });

    res.render("admin/studentReport", {
      student,
      logs,
      totalMeals: logs.length,
      totalSpent: logs.reduce((sum, log) => sum + (log.priceDeducted || 0), 0)
    });
  } catch (err) {
    next(err);
  }
});

// -------------------------------------------
// BALANCE MANAGEMENT
// -------------------------------------------
router.get("/balance", ensureLoggedIn, requireRole("admin"), async (req, res, next) => {
  try {
    const students = await Student.find().sort({ usn: 1 });
    res.render("admin/balance", { students });
  } catch (err) {
    next(err);
  }
});

router.get("/recharge/:id", ensureLoggedIn, requireRole("admin"), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).send("Student not found");
    }
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).send("Student not found");
    }
    res.render("admin/recharge", { student, error: null, success: null });
  } catch (err) {
    next(err);
  }
});

router.post("/recharge/:id", ensureLoggedIn, requireRole("admin"), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).send("Student not found");
    }

    const amount = Number(req.body.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      const student = await Student.findById(req.params.id);
      if (!student) return res.status(404).send("Student not found");
      return res.status(400).render("admin/recharge", {
        student,
        error: "Enter a valid positive amount!",
        success: null
      });
    }

    const student = await Student.findByIdAndUpdate(
      req.params.id,
      { $inc: { balance: amount } },
      { new: true }
    );
    if (!student) {
      return res.status(404).send("Student not found");
    }

    await RechargeHistory.create({
      studentId: student._id,
      usn: student.usn,
      name: student.name,
      amount,
      note: "Admin Recharge"
    });

    await Transaction.create({
      studentId: student._id,
      type: "credit",
      amount,
      description: "Wallet Recharge"
    });

    res.render("admin/recharge", {
      student,
      success: `₹${amount} added successfully!`,
      error: null
    });
  } catch (err) {
    console.error("Recharge error:", err);
    res.status(500).send("Server error");
  }
});

// -------------------------------------------
// RECHARGE HISTORY PAGE
// -------------------------------------------
router.get("/recharge-history", ensureLoggedIn, requireRole("admin"), async (req, res, next) => {
  try {
    const history = await RechargeHistory.find().sort({ time: -1 });
    res.render("admin/rechargeHistory", { history });
  } catch (err) {
    console.error("Recharge history error:", err);
    next(err);
  }
});

module.exports = router;
