// // routes/staff.js
// const express = require('express');
// const router = express.Router();

// const Staff = require('../models/Staff');
// const Student = require("../models/Student");
// const Attendance = require("../models/Attendance");
// const Transaction = require("../models/Transaction");

// const { ensureLoggedIn, ensureStaff } = require('../middlewares/auth');


// // ----------------------
// // CONFIG
// // ----------------------
// const MEAL_PRICES = {
//   breakfast: 20,
//   lunch: 40,
//   dinner: 40,
//   snacks: 15
// };

// const AUTO_DEDUCT = true; // set false to disable auto wallet deduction


// // ---------------------
// // LOGIN PAGE
// // ---------------------
// router.get('/login', (req, res) => {
//   res.render('staff/login', { error: null });
// });


// // ---------------------
// // LOGIN POST
// // ---------------------
// router.post('/login', async (req, res) => {
//   try {
//     const { username, password } = req.body;

//     const staff = await Staff.findOne({ username });
//     if (!staff) {
//       return res.render('staff/login', { error: 'User not found' });
//     }

//     const ok = await staff.comparePassword(password);
//     if (!ok) {
//       return res.render('staff/login', { error: 'Invalid credentials' });
//     }

//     req.session.user = {
//       id: staff._id,
//       role: "staff",
//       name: staff.name
//     };

//     res.redirect('/staff/dashboard');

//   } catch (err) {
//     console.error(err);
//     res.render('staff/login', { error: 'Server error' });
//   }
// });


// // ---------------------
// // STAFF DASHBOARD
// // ---------------------
// router.get('/dashboard', ensureStaff, (req, res) => {
//   res.render('staff/dashboard', {
//     staffName: req.session.user.name
//   });
// });


// // ---------------------
// // STAFF QR SCANNER PAGE
// // ---------------------
// router.get("/scan", ensureLoggedIn, ensureStaff, (req, res) => {
//   res.render("staff/scan", {
//     staffName: req.session.user.name
//   });
// });


// // ---------------------
// // QR SCAN API
// // ---------------------
// router.post("/scan/record", ensureLoggedIn, ensureStaff, async (req, res) => {
//   try {
//     const { qrText, mealType } = req.body;

//     let usn = null;
//     let meal = (mealType || "").toLowerCase();

//     // Try to parse QR content as JSON
//     try {
//       const parsed = JSON.parse(qrText);
//       if (parsed.usn) usn = parsed.usn;

//       if (parsed.meal) meal = parsed.meal;
//       if (parsed.studentId) {
//         const studentById = await Student.findById(parsed.studentId);
//         if (studentById) usn = studentById.usn;
//       }

//     } catch (e) {
//       // Not JSON, treat as plain USN
//       usn = qrText.trim();
//     }

//     if (!usn) {
//       return res.status(400).json({ ok: false, msg: "Invalid QR: no USN found." });
//     }

//     if (!["breakfast", "lunch", "dinner", "snacks"].includes(meal)) {
//       meal = "lunch"; // fallback
//     }

//     const student = await Student.findOne({ usn });
//     if (!student) {
//       return res.json({ ok: false, msg: `Student with USN ${usn} not found.` });
//     }

//     // Avoid duplicate marking for same meal on the same date
//     const startOfDay = new Date(); startOfDay.setHours(0,0,0,0);
//     const endOfDay = new Date(); endOfDay.setHours(23,59,59,999);

//     const already = await Attendance.findOne({
//       studentId: student._id,
//       mealType: meal,
//       date: { $gte: startOfDay, $lte: endOfDay }
//     });

//     if (already) {
//       return res.json({
//         ok: false,
//         msg: `${student.name} already marked ${meal} today.`
//       });
//     }

//     // Save attendance
//     const attendance = new Attendance({
//       studentId: student._id,
//       mealType: meal,
//       date: new Date()
//     });
//     await attendance.save();

//     // Auto deduct amount (optional)
//     let deducted = false;
//     let deductedAmount = 0;

//     if (AUTO_DEDUCT) {
//       const price = MEAL_PRICES[meal] || 0;

//       if (price > 0) {
//         student.balance = (student.balance || 0) - price;
//         if (student.balance < 0) student.balance = 0; // avoid negative
//         await student.save();

//         await Transaction.create({
//           studentId: student._id,
//           type: "debit",
//           amount: price,
//           description: `Auto-deduct for ${meal}`,
//         });

//         deducted = true;
//         deductedAmount = price;
//       }
//     }

//     return res.json({
//       ok: true,
//       msg: `Marked ${meal} for ${student.name}.`,
//       deducted,
//       deductedAmount,
//       balance: student.balance
//     });

//   } catch (err) {
//     console.error("QR Scan Error:", err);
//     res.json({ ok: false, msg: "Server error" });
//   }
// });


// // ---------------------
// // LOGOUT
// // ---------------------
// router.get('/logout', (req, res) => {
//   req.session.destroy(() => {
//     res.redirect('/');
//   });
// });


// module.exports = router;
// routes/staff.js


//if code doesnt work then uncommit
// const express = require('express');
// const router = express.Router();

// const Staff = require('../models/Staff');
// const Student = require("../models/Student");
// const MealLog = require("../models/MealLog");
// const Transaction = require("../models/Transaction");

// const { ensureLoggedIn, ensureStaff } = require('../middlewares/auth');


// // ----------------------
// // MEAL CONFIG
// // ----------------------
// const MEAL_PRICES = {
//   breakfast: 20,
//   lunch: 40,
//   snacks: 15,
//   dinner: 40
// };

// const AUTO_DEDUCT = true;


// // ---------------------
// // LOGIN PAGE
// // ---------------------
// router.get('/login', (req, res) => {
//   res.render('staff/login', { error: null });
// });


// // ---------------------
// // LOGIN POST
// // ---------------------
// router.post('/login', async (req, res) => {
//   try {
//     const { username, password } = req.body;

//     const staff = await Staff.findOne({ username });
//     if (!staff) {
//       return res.render('staff/login', { error: 'User not found' });
//     }

//     const ok = await staff.comparePassword(password);
//     if (!ok) {
//       return res.render('staff/login', { error: 'Invalid credentials' });
//     }

//     req.session.user = {
//       id: staff._id,
//       role: "staff",
//       name: staff.name
//     };

//     res.redirect('/staff/dashboard');

//   } catch (err) {
//     console.error(err);
//     res.render('staff/login', { error: 'Server error' });
//   }
// });


// // ---------------------
// // STAFF DASHBOARD
// // ---------------------
// router.get('/dashboard', ensureStaff, (req, res) => {
//   res.render('staff/dashboard', {
//     staffName: req.session.user.name
//   });
// });


// // ---------------------
// // STAFF QR SCANNER PAGE
// // ---------------------
// router.get("/scan", ensureLoggedIn, ensureStaff, (req, res) => {
//   res.render("staff/scan", {
//     staffName: req.session.user.name
//   });
// });


// // ---------------------
// // SCAN API → Write MealLog
// // ---------------------
// router.post("/scan/record", ensureLoggedIn, ensureStaff, async (req, res) => {
//   try {
//     const { qrText, mealType } = req.body;

//     let usn = null;
//     const meal = (mealType || "").toLowerCase();

//     // Try to parse JSON QR
//     try {
//       const parsed = JSON.parse(qrText);
//       if (parsed.usn) usn = parsed.usn;

//       if (parsed.studentId) {
//         const studentById = await Student.findById(parsed.studentId);
//         if (studentById) usn = studentById.usn;
//       }

//     } catch {
//       // Plain string USN
//       usn = qrText.trim();
//     }

//     if (!usn) {
//       return res.json({ ok: false, msg: "Invalid QR. USN missing." });
//     }

//     if (!["breakfast", "lunch", "dinner", "snacks"].includes(meal)) {
//       return res.json({ ok: false, msg: "Invalid meal type." });
//     }

//     const student = await Student.findOne({ usn });
//     if (!student) {
//       return res.json({ ok: false, msg: `Student with USN ${usn} not found.` });
//     }

//     // Prevent duplicate meals for the same day
//     const start = new Date(); start.setHours(0,0,0,0);
//     const end = new Date();   end.setHours(23,59,59,999);

//     const exists = await MealLog.findOne({
//       studentId: student._id,
//       mealType: meal,
//       time: { $gte: start, $lte: end }
//     });

//     if (exists) {
//       return res.json({
//         ok: false,
//         msg: `${student.name} already had ${meal} today.`
//       });
//     }

//     // --------------------
//     // CREATE ENTRY IN MealLog
//     // --------------------
//     const price = MEAL_PRICES[meal] || 0;

//     await MealLog.create({
//       studentId: student._id,
//       usn: student.usn,
//       mealType: meal,
//       priceDeducted: AUTO_DEDUCT ? price : 0
//     });

//     let deducted = false;

//     // --------------------
//     // AUTO WALLET DEDUCT
//     // --------------------
//     if (AUTO_DEDUCT && price > 0) {
//       const newBalance = Math.max(0, (student.balance || 0) - price);

//       student.balance = newBalance;
//       await student.save();

//       await Transaction.create({
//         studentId: student._id,
//         type: "debit",
//         amount: price,
//         description: `Meal: ${meal}`
//       });

//       deducted = true;
//     }

//     return res.json({
//       ok: true,
//       msg: `Marked ${meal} for ${student.name}`,
//       deducted,
//       deductedAmount: price,
//       balance: student.balance
//     });

//   } catch (err) {
//     console.error("SCAN ERROR:", err);
//     res.json({ ok: false, msg: "Server error" });
//   }
// });


// // ---------------------
// // LOGOUT
// // ---------------------
// router.get('/logout', (req, res) => {
//   req.session.destroy(() => {
//     res.redirect('/');
//   });
// });

// module.exports = router;
const express = require('express');
const router = express.Router();

const Staff = require('../models/Staff');
const Student = require("../models/Student");
const MealLog = require("../models/MealLog");
const Transaction = require("../models/Transaction");

const { ensureLoggedIn, ensureStaff } = require('../middlewares/auth');

// ----------------------
// MEAL CONFIG
// ----------------------
const MEAL_PRICES = {
  breakfast: 20,
  lunch: 40,
  snacks: 15,
  dinner: 40
};

const VALID_MEALS = Object.keys(MEAL_PRICES);
const AUTO_DEDUCT = true;


// ---------------------
// LOGIN PAGE
// ---------------------
router.get('/login', (req, res) => {
  res.render('staff/login', { error: null });
});


// ---------------------
// LOGIN POST
// ---------------------
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    const staff = await Staff.findOne({ username });
    if (!staff) return res.render('staff/login', { error: 'User not found' });

    const ok = await staff.comparePassword(password);
    if (!ok) return res.render('staff/login', { error: 'Invalid credentials' });

    req.session.user = {
      id: staff._id,
      role: "staff",
      name: staff.name
    };

    res.redirect('/staff/dashboard');

  } catch (err) {
    console.error(err);
    res.render('staff/login', { error: 'Server error' });
  }
});


// ---------------------
// STAFF DASHBOARD
// ---------------------
router.get('/dashboard', ensureStaff, (req, res) => {
  res.render('staff/dashboard', {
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
// SCAN API → MealLog System
// ---------------------
router.post("/scan/record", ensureLoggedIn, ensureStaff, async (req, res) => {
  try {
    const { qrText, mealType } = req.body;

    if (!qrText) {
      return res.json({ ok: false, msg: "QR text missing" });
    }

    let usn = null;
    let meal = (mealType || "").trim().toLowerCase();

    // -------------------
    // QR JSON or Plain USN
    // -------------------
    try {
      const parsed = JSON.parse(qrText);
      if (parsed.usn) usn = parsed.usn;

      if (parsed.studentId) {
        const s = await Student.findById(parsed.studentId);
        if (s) usn = s.usn;
      }

    } catch {
      usn = qrText.trim();
    }

    if (!usn) {
      return res.json({ ok: false, msg: "Invalid QR. No USN detected." });
    }

    // Normalize meal type
    if (!VALID_MEALS.includes(meal)) {
      return res.json({ ok: false, msg: "Invalid meal type." });
    }

    const student = await Student.findOne({ usn });
    if (!student) {
      return res.json({ ok: false, msg: `Student not found (${usn})` });
    }

    // --------------------
    // Prevent duplicate meal for today
    // --------------------
    const start = new Date(); start.setHours(0,0,0,0);
    const exists = await MealLog.findOne({
      studentId: student._id,
      mealType: meal,
      time: { $gte: start }
    });

    if (exists) {
      return res.json({
        ok: false,
        msg: `${student.name} already had ${meal} today`
      });
    }

    // --------------------
    // Create MealLog
    // --------------------
    const price = MEAL_PRICES[meal] || 0;

    await MealLog.create({
      studentId: student._id,
      usn: student.usn,
      mealType: meal,
      priceDeducted: AUTO_DEDUCT ? price : 0,
      time: new Date()
    });

    // --------------------
    // Auto Deduct Wallet
    // --------------------
    let deducted = false;

    if (AUTO_DEDUCT && price > 0) {
      const oldBalance = student.balance || 0;
      student.balance = Math.max(0, oldBalance - price);
      await student.save();

      await Transaction.create({
        studentId: student._id,
        type: "debit",
        amount: price,
        description: `Meal: ${meal}`
      });

      deducted = true;
    }

    return res.json({
      ok: true,
      msg: `Marked ${meal} for ${student.name}`,
      deducted,
      deductedAmount: price,
      balance: student.balance
    });

  } catch (err) {
    console.error("STAFF SCAN ERROR:", err);
    res.json({ ok: false, msg: "Server error" });
  }
});


// ---------------------
// LOGOUT
// ---------------------
router.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

module.exports = router;
