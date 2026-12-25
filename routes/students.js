const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");

const Student = require("../models/Student");
const Transaction = require("../models/Transaction");
const MealLog = require("../models/MealLog");
const { createBrandedPDF } = require("../utils/pdfHelper");
const { drawTable } = require("../utils/pdfTable");
const { getTimeInTimezone } = require("../services/configService");
const { ensureLoggedIn, requireRole } = require("../middlewares/auth");

// -----------------------
// STUDENT LOGIN PAGE
// -----------------------
router.get("/login", (req, res) => {
  res.render("students/login", { error: null, success: null });
});

router.post("/login", async (req, res) => {
  const usn = (req.body.usn || "").trim();
  const password = req.body.password || "";

  try {
    if (!usn || !password) {
      return res.render("students/login", {
        error: "USN and password are required!",
        success: null
      });
    }

    const student = await Student.findOne({ usn });
    if (!student) {
      return res.render("students/login", {
        error: "Student not found!",
        success: null
      });
    }

    const correct = await bcrypt.compare(password, student.password);
    if (!correct) {
      return res.render("students/login", {
        error: "Invalid credentials!",
        success: null
      });
    }

    req.session.user = {
      id: student._id,
      name: student.name,
      role: "student"
    };

    req.session.save(() => res.redirect("/students/dashboard"));
  } catch (err) {
    console.error("Student login error:", err);
    res.status(500).render("students/login", {
      error: "Server error",
      success: null
    });
  }
});

// -----------------------
// DASHBOARD
// -----------------------
router.get("/dashboard", ensureLoggedIn, requireRole("student"), (req, res) => {
  res.render("students/dashboard", {
    studentName: req.session.user.name
  });
});

// -----------------------
// LOGOUT
// -----------------------
router.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/");
  });
});

// -----------------------
// STUDENT MENU PAGE
// -----------------------
router.get("/menu", ensureLoggedIn, requireRole("student"), (req, res) => {
  res.render("students/menu", {
    studentName: req.session.user.name,
    menuImage: "/images/mess menu.jpeg",
    menuOriginalLink: "https://drive.google.com/file/d/1KewwnoOoDYHkakjk7FyyIxZ-u3x5PEo_/view"
  });
});

// -----------------------
// STUDENT BALANCE PAGE
// -----------------------
router.get("/balance", ensureLoggedIn, requireRole("student"), async (req, res) => {
  try {
    const studentId = req.session.user.id;
    const student = await Student.findById(studentId);
    if (!student) {
      return req.session.destroy(() => res.redirect("/students/login"));
    }

    const transactions = await Transaction.find({ studentId }).sort({ date: -1 });

    res.render("students/balance", {
      studentName: student.name,
      balance: student.balance,
      transactions
    });
  } catch (err) {
    console.error("Student balance error:", err);
    res.render("students/balance", {
      studentName: req.session.user.name,
      balance: 0,
      transactions: []
    });
  }
});

// -----------------------
// STUDENT ATTENDANCE PAGE (MealLog powered)
// -----------------------
router.get("/attendance", ensureLoggedIn, requireRole("student"), async (req, res) => {
  try {
    const studentId = req.session.user.id;
    const logs = await MealLog.find({ studentId }).sort({ time: -1 });
    const attendance = logs.map((l) => ({
      mealType: (l.mealType || "").toLowerCase(),
      date: l.time
    }));

    const totalBreakfast = attendance.filter((a) => a.mealType === "breakfast").length;
    const totalLunch = attendance.filter((a) => a.mealType === "lunch").length;
    const totalDinner = attendance.filter((a) => a.mealType === "dinner").length;
    const totalSnacks = attendance.filter((a) => a.mealType === "snacks").length;

    const nowTz = getTimeInTimezone(new Date());
    const monthlyAttendanceCount = attendance.filter((a) => {
      const tz = getTimeInTimezone(new Date(a.date));
      return tz.month === nowTz.month && tz.year === nowTz.year;
    }).length;

    res.render("students/attendance", {
      studentName: req.session.user.name,
      attendance,
      totalBreakfast,
      totalLunch,
      totalDinner,
      totalSnacks,
      monthlyAttendanceCount
    });
  } catch (err) {
    console.error("Student attendance error:", err);
    res.render("students/attendance", {
      studentName: req.session.user?.name || "Student",
      attendance: [],
      totalBreakfast: 0,
      totalLunch: 0,
      totalDinner: 0,
      totalSnacks: 0,
      monthlyAttendanceCount: 0
    });
  }
});

// -----------------------
// STUDENT REPORTS PAGE
// -----------------------
router.get("/reports", ensureLoggedIn, requireRole("student"), (req, res) => {
  res.render("students/reports", {
    studentName: req.session.user.name
  });
});

// -----------------------
// STUDENT PROFILE PAGE
// -----------------------
router.get("/profile", ensureLoggedIn, requireRole("student"), async (req, res, next) => {
  try {
    const student = await Student.findById(req.session.user.id).select("-password");
    if (!student) {
      return req.session.destroy(() => res.redirect("/students/login"));
    }
    res.render("students/profile", {
      studentName: student.name,
      student
    });
  } catch (err) {
    next(err);
  }
});

// -------------------------------------
// MONTHLY ATTENDANCE REPORT (BRANDED)
// -------------------------------------
router.get("/reports/download/monthly", ensureLoggedIn, requireRole("student"), async (req, res, next) => {
  try {
    const studentId = req.session.user.id;
    const student = await Student.findById(studentId);
    if (!student) return res.status(404).send("Student not found");

    const logs = await MealLog.find({ studentId }).sort({ time: -1 });
    const now = new Date();
    const nowTz = getTimeInTimezone(now);

    const monthly = logs.filter((l) => {
      const tz = getTimeInTimezone(new Date(l.time));
      return tz.month === nowTz.month && tz.year === nowTz.year;
    });

    const doc = createBrandedPDF(res, "Monthly Attendance Report");
    doc.fontSize(13).text(`Student Name: ${student.name}`);
    doc.text(`USN: ${student.usn}`);
    doc.text(`Month: ${now.toLocaleString("default", { month: "long" })} ${nowTz.year}`);
    doc.moveDown();

    doc.fontSize(13).fillColor("#1e7e34").text("Attendance Records:");
    doc.fillColor("black");
    doc.moveDown(0.5);

    if (monthly.length === 0) {
      doc.fontSize(11).text("No records found.");
    } else {
      const headers = ["Date", "Meal Type", "Cost (Rs.)"];
      const rows = monthly.map((a) => [
        new Date(a.time).toLocaleDateString("en-IN"),
        String(a.mealType || "").toUpperCase(),
        a.priceDeducted || 0
      ]);
      drawTable(doc, 50, doc.y, headers, rows);
    }

    addFooter(doc);
    doc.end();
  } catch (err) {
    next(err);
  }
});

// -------------------------------------
// FULL ATTENDANCE REPORT (BRANDED)
// -------------------------------------
router.get("/reports/download/full", ensureLoggedIn, requireRole("student"), async (req, res, next) => {
  try {
    const studentId = req.session.user.id;
    const student = await Student.findById(studentId);
    if (!student) return res.status(404).send("Student not found");

    const logs = await MealLog.find({ studentId }).sort({ time: -1 });
    const doc = createBrandedPDF(res, "Full Attendance Report");

    doc.fontSize(13).text(`Student Name: ${student.name}`);
    doc.text(`USN: ${student.usn}`);
    doc.text(`Total Records: ${logs.length}`);
    doc.moveDown();

    doc.fontSize(13).fillColor("#1e7e34").text("Attendance History:");
    doc.fillColor("black");
    doc.moveDown(0.5);

    if (logs.length === 0) {
      doc.fontSize(11).text("No records found.");
    } else {
      const headers = ["Date", "Meal Type", "Cost (Rs.)"];
      const rows = logs.map((a) => [
        new Date(a.time).toLocaleDateString("en-IN"),
        String(a.mealType || "").toUpperCase(),
        a.priceDeducted || 0
      ]);
      drawTable(doc, 50, doc.y, headers, rows);
    }

    addFooter(doc);
    doc.end();
  } catch (err) {
    next(err);
  }
});

// -------------------------------------
// WALLET REPORT (BRANDED)
// -------------------------------------
router.get("/reports/download/wallet", ensureLoggedIn, requireRole("student"), async (req, res, next) => {
  try {
    const studentId = req.session.user.id;
    const student = await Student.findById(studentId);
    if (!student) return res.status(404).send("Student not found");

    const transactions = await Transaction.find({ studentId }).sort({ date: -1 });
    const doc = createBrandedPDF(res, "Wallet and Transaction Report");

    doc.fontSize(13).text(`Student Name: ${student.name}`);
    doc.text(`USN: ${student.usn}`);
    doc.text(`Current Balance: Rs. ${student.balance}`);
    doc.moveDown();

    doc.fontSize(13).fillColor("#1e7e34").text("Transaction History:");
    doc.fillColor("black");
    doc.moveDown(0.5);

    if (transactions.length === 0) {
      doc.fontSize(11).text("No transactions found.");
    } else {
      const headers = ["Date", "Type", "Description", "Amount (Rs.)"];
      const rows = transactions.map((t) => [
        new Date(t.date).toLocaleDateString("en-IN"),
        String(t.type || "").toUpperCase(),
        t.description || "-",
        t.amount
      ]);
      drawTable(doc, 50, doc.y, headers, rows);
    }

    addFooter(doc);
    doc.end();
  } catch (err) {
    next(err);
  }
});

function addFooter(doc) {
  doc.moveDown(2);
  doc
    .fontSize(10)
    .fillColor("gray")
    .text("Generated by Mess Management System • Spartans", 50, doc.y, {
      align: "center",
      width: 500
    });
  doc.text(`Generated on: ${new Date().toLocaleDateString("en-IN")}`, 50, doc.y, {
    align: "center",
    width: 500
  });
}

module.exports = router;
