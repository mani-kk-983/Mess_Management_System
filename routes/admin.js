// const express = require('express');
// const router = express.Router();
// const bcrypt = require('bcrypt');

// const Admin = require('../models/Admin');
// const Student = require('../models/Student');
// const MealLog = require("../models/MealLog");
// const RechargeHistory = require("../models/RechargeHistory");

// const adminCtrl = require('../controllers/adminController');
// const reports = require('../services/reportService');
// const { sendEmail } = require("../services/emailService");

// const { ensureLoggedIn, requireRole } = require('../middlewares/auth');


// // ------------------------------
// // ACCESS CONTROL
// // ------------------------------
// const isAdminLoggedIn = (req, res, next) => {
//   if (!req.session.user || req.session.user.role !== "admin") {
//     return res.redirect("/admin/login");
//   }
//   next();
// };

// const allowAdminOrStaff = (req, res, next) => {
//   if (!req.session.user) return res.redirect("/staff/login");

//   if (req.session.user.role === "admin" || req.session.user.role === "staff") {
//     return next();
//   }

//   return res.status(403).send("Forbidden");
// };


// // ------------------------------
// // LOGIN
// // ------------------------------
// router.get('/login', (req, res) => {
//   res.render('admin/login', { error: null });
// });

// router.post('/login', async (req, res) => {
//   const { username, password } = req.body;

//   const admin = await Admin.findOne({ username });
//   if (!admin) {
//     return res.render("admin/login", { error: "Admin not found!" });
//   }

//   const match = await bcrypt.compare(password, admin.password);
//   if (!match) {
//     return res.render("admin/login", { error: "Incorrect password!" });
//   }

//   req.session.user = {
//     id: admin._id,
//     role: "admin",
//     name: admin.username
//   };

//   res.redirect('/admin/dashboard');
// });

// router.get('/logout', (req, res) => {
//   req.session.destroy(() => res.redirect('/'));
// });


// // ------------------------------
// // DASHBOARD (MealLog Powered)
// // ------------------------------
// router.get('/dashboard', ensureLoggedIn, requireRole("admin"), adminCtrl.dashboard);


// // ------------------------------
// // STUDENT MANAGEMENT
// // ------------------------------
// router.get('/students', ensureLoggedIn, requireRole('admin'), adminCtrl.studentList);
// router.get('/students/new', ensureLoggedIn, requireRole('admin'), adminCtrl.studentNewForm);
// router.post('/students', ensureLoggedIn, requireRole('admin'), adminCtrl.studentCreate);
// router.get('/students/:id/edit', ensureLoggedIn, requireRole('admin'), adminCtrl.studentEditForm);
// router.post('/students/:id', ensureLoggedIn, requireRole('admin'), adminCtrl.studentUpdate);
// router.post('/students/:id/delete', ensureLoggedIn, requireRole('admin'), adminCtrl.studentDelete);


// // ------------------------------
// // STUDENT PDF & EXCEL REPORTS
// // ------------------------------
// router.get('/student/:id/report.pdf', ensureLoggedIn, requireRole('admin'), async (req, res) => {
//   const { from, to } = req.query;
//   await reports.generateStudentPdf(req.params.id, from, to, res);
// });

// router.get('/student/:id/report.xlsx', ensureLoggedIn, requireRole('admin'), async (req, res) => {
//   const { from, to } = req.query;
//   await reports.generateStudentExcel(req.params.id, from, to, res);
// });


// // ------------------------------
// // ADD STUDENT + EMAIL
// // ------------------------------
// router.get("/add-student", ensureLoggedIn, requireRole("admin"), (req, res) => {
//   res.render("admin/addStudent", { success: null, error: null });
// });

// router.post("/add-student", ensureLoggedIn, requireRole("admin"), async (req, res) => {
//   try {
//     const { usn, name, email, password, phone } = req.body;

//     const exists = await Student.findOne({ usn });
//     if (exists) {
//       return res.render("admin/addStudent", {
//         error: "Student already exists!",
//         success: null
//       });
//     }

//     const student = new Student({ usn, name, email, password, phone });
//     await student.save();

//     if (email) {
//       await sendEmail(
//         email,
//         "MMS Account Created",
//         `
//           <h2>Hello ${name},</h2>
//           <p>Your MMS account is ready.</p>
//           <p><strong>USN:</strong> ${usn}</p>
//           <p><strong>Password:</strong> ${password}</p>
//         `
//       );
//     }

//     res.redirect("/admin/students");

//   } catch (err) {
//     console.error(err);
//     res.render("admin/addStudent", {
//       error: "Server Error",
//       success: null
//     });
//   }
// });


// // ------------------------------
// // QR SCANNER PAGE (Admin + Staff)
// // ------------------------------
// router.get("/scan", allowAdminOrStaff, (req, res) => {
//   res.render("admin/scan");
// });


// // ------------------------------
// // MEAL LOGS
// // ------------------------------
// router.get("/meal-logs", ensureLoggedIn, requireRole("admin"), async (req, res) => {
//   const logs = await MealLog.find().sort({ time: -1 }).populate("studentId");
//   res.render("admin/mealLogs", { logs });
// });


// // ------------------------------
// // TODAY’S MEALS (MealLog)
// // ------------------------------
// router.get("/today-meals", allowAdminOrStaff, async (req, res) => {
//   const start = new Date();
//   start.setHours(0, 0, 0, 0);

//   const logs = await MealLog.find({ time: { $gte: start } })
//     .sort({ time: -1 })
//     .populate("studentId");

//   res.render("admin/todayMeals", {
//     logs,
//     count: logs.length
//   });
// });


// // ------------------------------
// // STUDENT MEAL REPORT
// // ------------------------------
// router.get("/student-report", ensureLoggedIn, requireRole("admin"), (req, res) => {
//   res.render("admin/studentReportSearch", { error: null });
// });

// router.post("/student-report", ensureLoggedIn, requireRole("admin"), async (req, res) => {
//   const { usn } = req.body;

//   const student = await Student.findOne({ usn });
//   if (!student) {
//     return res.render("admin/studentReportSearch", { error: "Student not found!" });
//   }

//   const logs = await MealLog.find({ usn }).sort({ time: -1 });

//   res.render("admin/studentReport", {
//     student,
//     logs,
//     totalMeals: logs.length,
//     totalSpent: logs.reduce((sum, log) => sum + log.priceDeducted, 0)
//   });
// });


// // ------------------------------
// // BALANCE MANAGEMENT
// // ------------------------------
// router.get("/balance", ensureLoggedIn, requireRole("admin"), async (req, res) => {
//   const students = await Student.find().sort({ usn: 1 });
//   res.render("admin/balance", { students });
// });

// router.get("/recharge/:id", ensureLoggedIn, requireRole("admin"), async (req, res) => {
//   const student = await Student.findById(req.params.id);
//   res.render("admin/recharge", { student, error: null, success: null });
// });

// router.post("/recharge/:id", ensureLoggedIn, requireRole("admin"), async (req, res) => {
//   try {
//     const { amount } = req.body;
//     const student = await Student.findById(req.params.id);

//     if (!amount || amount <= 0) {
//       return res.render("admin/recharge", {
//         student,
//         error: "Enter valid amount!",
//         success: null
//       });
//     }

//     student.balance += Number(amount);
//     await student.save();

//     await RechargeHistory.create({
//       studentId: student._id,
//       usn: student.usn,
//       name: student.name,
//       amount: Number(amount)
//     });

//     res.render("admin/recharge", {
//       student,
//       success: `₹${amount} added successfully!`,
//       error: null
//     });

//   } catch (err) {
//     console.error(err);
//     res.send("Server error");
//   }
// });


// // ------------------------------
// module.exports = router;



//super final
// const express = require('express');
// const router = express.Router();
// const bcrypt = require('bcrypt');

// const Admin = require('../models/Admin');
// const Student = require('../models/Student');
// const MealLog = require("../models/MealLog");
// const RechargeHistory = require("../models/RechargeHistory");

// const adminCtrl = require('../controllers/adminController');
// const reports = require('../services/reportService');
// const { sendEmail } = require("../services/emailService");

// const { ensureLoggedIn, requireRole } = require('../middlewares/auth');


// // -------------------------------------------
// // ACCESS CONTROL
// // -------------------------------------------
// const isAdminLoggedIn = (req, res, next) => {
//   if (!req.session.user || req.session.user.role !== "admin") {
//     return res.redirect("/admin/login");
//   }
//   next();
// };

// const allowAdminOrStaff = (req, res, next) => {
//   if (!req.session.user) return res.redirect("/staff/login");

//   if (req.session.user.role === "admin" || req.session.user.role === "staff") {
//     return next();
//   }
//   return res.status(403).send("Forbidden");
// };


// // -------------------------------------------
// // LOGIN
// // -------------------------------------------
// router.get('/login', (req, res) => {
//   res.render('admin/login', { error: null });
// });

// router.post('/login', async (req, res) => {
//   const { username, password } = req.body;

//   const admin = await Admin.findOne({ username });
//   if (!admin) {
//     return res.render("admin/login", { error: "Admin not found!" });
//   }

//   const match = await bcrypt.compare(password, admin.password);
//   if (!match) {
//     return res.render("admin/login", { error: "Incorrect password!" });
//   }

//   req.session.user = {
//     id: admin._id,
//     role: "admin",
//     name: admin.username
//   };

//   res.redirect('/admin/dashboard');
// });

// router.get('/logout', (req, res) => {
//   req.session.destroy(() => res.redirect('/'));
// });


// // -------------------------------------------
// // DASHBOARD (MealLog Powered)
// // -------------------------------------------
// router.get('/dashboard', ensureLoggedIn, requireRole("admin"), adminCtrl.dashboard);


// // -------------------------------------------
// // STUDENT CRUD
// // -------------------------------------------
// router.get('/students', ensureLoggedIn, requireRole('admin'), adminCtrl.studentList);
// router.get('/students/new', ensureLoggedIn, requireRole('admin'), adminCtrl.studentNewForm);
// router.post('/students', ensureLoggedIn, requireRole('admin'), adminCtrl.studentCreate);
// router.get('/students/:id/edit', ensureLoggedIn, requireRole('admin'), adminCtrl.studentEditForm);
// router.post('/students/:id', ensureLoggedIn, requireRole('admin'), adminCtrl.studentUpdate);
// router.post('/students/:id/delete', ensureLoggedIn, requireRole('admin'), adminCtrl.studentDelete);


// // -------------------------------------------
// // REPORT GENERATION
// // -------------------------------------------
// router.get('/student/:id/report.pdf', ensureLoggedIn, requireRole('admin'), async (req, res) => {
//   const { from, to } = req.query;
//   await reports.generateStudentPdf(req.params.id, from, to, res);
// });

// router.get('/student/:id/report.xlsx', ensureLoggedIn, requireRole('admin'), async (req, res) => {
//   const { from, to } = req.query;
//   await reports.generateStudentExcel(req.params.id, from, to, res);
// });


// // -------------------------------------------
// // ADD STUDENT + EMAIL
// // -------------------------------------------
// router.get("/add-student", ensureLoggedIn, requireRole("admin"), (req, res) => {
//   res.render("admin/addStudent", { success: null, error: null });
// });

// router.post("/add-student", ensureLoggedIn, requireRole("admin"), async (req, res) => {
//   try {
//     const { usn, name, email, password, phone } = req.body;

//     const exists = await Student.findOne({ usn });
//     if (exists) {
//       return res.render("admin/addStudent", {
//         error: "Student already exists!",
//         success: null
//       });
//     }

//     const student = new Student({ usn, name, email, password, phone });
//     await student.save();

//     if (email) {
//       await sendEmail(
//         email,
//         "MMS Account Created",
//         `
//           <h2>Hello ${name},</h2>
//           <p>Your MMS account is ready.</p>
//           <p><strong>USN:</strong> ${usn}</p>
//           <p><strong>Password:</strong> ${password}</p>
//         `
//       );
//     }

//     res.redirect("/admin/students");

//   } catch (err) {
//     console.error(err);
//     res.render("admin/addStudent", {
//       error: "Server Error",
//       success: null
//     });
//   }
// });


// // -------------------------------------------
// // QR SCANNER PAGE (Admin + Staff)
// // -------------------------------------------
// router.get("/scan", allowAdminOrStaff, (req, res) => {
//   res.render("admin/scan");
// });


// // -------------------------------------------
// // ⚠️ FIXED: MEAL ENTRY API (USED BY QR SCANNER)
// // -------------------------------------------
// router.post("/meal-entry", allowAdminOrStaff, async (req, res) => {
//   try {
//     const { usn } = req.body;
//     if (!usn) {
//       return res.json({ success: false, message: "Invalid QR scan!" });
//     }

//     const student = await Student.findOne({ usn });
//     if (!student) {
//       return res.json({ success: false, message: "Student not found!" });
//     }

//     // Detect meal based on time
//     const now = new Date();
//     const minutes = now.getHours() * 60 + now.getMinutes();

//     let mealType = null;
//     let price = 0;

//     if (minutes >= 480 && minutes <= 570) { mealType = "breakfast"; price = 20; }
//     else if (minutes >= 750 && minutes <= 870) { mealType = "lunch"; price = 40; }
//     else if (minutes >= 1020 && minutes <= 1080) { mealType = "snacks"; price = 15; }
//     else if (minutes >= 1200 && minutes <= 1290) { mealType = "dinner"; price = 40; }
//     else {
//       return res.json({ success: false, message: "Not a valid meal time!" });
//     }

//     // Prevent duplicate meals on same day
//     const start = new Date(); start.setHours(0,0,0,0);
//     const existing = await MealLog.findOne({
//       usn,
//       mealType,
//       time: { $gte: start }
//     });

//     if (existing) {
//       return res.json({ success: false, message: `Already taken ${mealType} today` });
//     }

//     // Save meal
//     await MealLog.create({
//       studentId: student._id,
//       usn,
//       mealType,
//       priceDeducted: price,
//       time: now
//     });

//     // Deduct balance
//     student.balance -= price;
//     await student.save();

//     return res.json({
//       success: true,
//       message: `${mealType} recorded for ${student.name}, ₹${price} deducted`
//     });

//   } catch (err) {
//     console.error("Meal entry error:", err);
//     res.json({ success: false, message: "Server error" });
//   }
// });


// // -------------------------------------------
// // MEAL LOGS
// // -------------------------------------------
// router.get("/meal-logs", ensureLoggedIn, requireRole("admin"), async (req, res) => {
//   const logs = await MealLog.find().sort({ time: -1 }).populate("studentId");
//   res.render("admin/mealLogs", { logs });
// });


// // -------------------------------------------
// // TODAY’S MEALS
// // -------------------------------------------
// router.get("/today-meals", allowAdminOrStaff, async (req, res) => {
//   const start = new Date(); start.setHours(0,0,0,0);

//   const logs = await MealLog.find({ time: { $gte: start } })
//     .sort({ time: -1 })
//     .populate("studentId");

//   res.render("admin/todayMeals", {
//     logs,
//     count: logs.length
//   });
// });


// // -------------------------------------------
// // STUDENT REPORT
// // -------------------------------------------
// router.get("/student-report", ensureLoggedIn, requireRole("admin"), (req, res) => {
//   res.render("admin/studentReportSearch", { error: null });
// });

// router.post("/student-report", ensureLoggedIn, requireRole("admin"), async (req, res) => {
//   const { usn } = req.body;

//   const student = await Student.findOne({ usn });
//   if (!student) {
//     return res.render("admin/studentReportSearch", {
//       error: "Student not found!"
//     });
//   }

//   const logs = await MealLog.find({ usn }).sort({ time: -1 });

//   res.render("admin/studentReport", {
//     student,
//     logs,
//     totalMeals: logs.length,
//     totalSpent: logs.reduce((s, log) => s + log.priceDeducted, 0)
//   });
// });


// // -------------------------------------------
// // BALANCE MANAGEMENT
// // -------------------------------------------
// router.get("/balance", ensureLoggedIn, requireRole("admin"), async (req, res) => {
//   const students = await Student.find().sort({ usn: 1 });
//   res.render("admin/balance", { students });
// });

// router.get("/recharge/:id", ensureLoggedIn, requireRole("admin"), async (req, res) => {
//   const student = await Student.findById(req.params.id);
//   res.render("admin/recharge", { student, error: null, success: null });
// });

// router.post("/recharge/:id", ensureLoggedIn, requireRole("admin"), async (req, res) => {
//   try {
//     const { amount } = req.body;
//     const student = await Student.findById(req.params.id);

//     if (!amount || amount <= 0) {
//       return res.render("admin/recharge", {
//         student,
//         error: "Enter valid amount!",
//         success: null
//       });
//     }

//     student.balance += Number(amount);
//     await student.save();

//     await RechargeHistory.create({
//       studentId: student._id,
//       usn: student.usn,
//       name: student.name,
//       amount: Number(amount)
//     });

//     res.render("admin/recharge", {
//       student,
//       success: `₹${amount} added successfully!`,
//       error: null
//     });

//   } catch (err) {
//     console.error(err);
//     res.send("Server error");
//   }
// });


// // -------------------------------------------
// module.exports = router;
const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');

const Admin = require('../models/Admin');
const Student = require('../models/Student');
const MealLog = require("../models/MealLog");
const RechargeHistory = require("../models/RechargeHistory");

const adminCtrl = require('../controllers/adminController');
const reports = require('../services/reportService');
const { sendEmail } = require("../services/emailService");

const { ensureLoggedIn, requireRole } = require('../middlewares/auth');


// -------------------------------------------
// ACCESS CONTROL
// -------------------------------------------
const isAdminLoggedIn = (req, res, next) => {
  if (!req.session.user || req.session.user.role !== "admin") {
    return res.redirect("/admin/login");
  }
  next();
};

const allowAdminOrStaff = (req, res, next) => {
  if (!req.session.user) return res.redirect("/staff/login");

  if (req.session.user.role === "admin" || req.session.user.role === "staff") {
    return next();
  }
  return res.status(403).send("Forbidden");
};


// -------------------------------------------
// LOGIN
// -------------------------------------------
router.get('/login', (req, res) => {
  res.render('admin/login', { error: null });
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body;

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

  res.redirect('/admin/dashboard');
});

router.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});


// -------------------------------------------
// DASHBOARD (MealLog Powered)
// -------------------------------------------
router.get('/dashboard', ensureLoggedIn, requireRole("admin"), adminCtrl.dashboard);


// -------------------------------------------
// STUDENT CRUD
// -------------------------------------------
router.get('/students', ensureLoggedIn, requireRole('admin'), adminCtrl.studentList);
router.get('/students/new', ensureLoggedIn, requireRole('admin'), adminCtrl.studentNewForm);
router.post('/students', ensureLoggedIn, requireRole('admin'), adminCtrl.studentCreate);
router.get('/students/:id/edit', ensureLoggedIn, requireRole('admin'), adminCtrl.studentEditForm);
router.post('/students/:id', ensureLoggedIn, requireRole('admin'), adminCtrl.studentUpdate);
router.post('/students/:id/delete', ensureLoggedIn, requireRole('admin'), adminCtrl.studentDelete);


// -------------------------------------------
// REPORT GENERATION
// -------------------------------------------
router.get('/student/:id/report.pdf', ensureLoggedIn, requireRole('admin'), async (req, res) => {
  await reports.generateStudentPdf(req.params.id, req.query.from, req.query.to, res);
});

router.get('/student/:id/report.xlsx', ensureLoggedIn, requireRole('admin'), async (req, res) => {
  await reports.generateStudentExcel(req.params.id, req.query.from, req.query.to, res);
});


// -------------------------------------------
// ADD STUDENT + EMAIL
// -------------------------------------------
router.get("/add-student", ensureLoggedIn, requireRole("admin"), (req, res) => {
  res.render("admin/addStudent", { success: null, error: null });
});

router.post("/add-student", ensureLoggedIn, requireRole("admin"), async (req, res) => {
  try {
    const { usn, name, email, password, phone } = req.body;

    if (await Student.findOne({ usn })) {
      return res.render("admin/addStudent", { error: "Student already exists!", success: null });
    }

    const student = new Student({ usn, name, email, password, phone });
    await student.save();

    if (email) {
      await sendEmail(
        email,
        "MMS Account Created",
        `
          <h2>Hello ${name},</h2>
          <p>Your MMS account is ready.</p>
          <p><strong>USN:</strong> ${usn}</p>
          <p><strong>Password:</strong> ${password}</p>
        `
      );
    }

    res.redirect("/admin/students");

  } catch (err) {
    console.error(err);
    res.render("admin/addStudent", { error: "Server Error", success: null });
  }
});


// -------------------------------------------
// QR SCANNER PAGE (Admin + Staff)
// -------------------------------------------
router.get("/scan", allowAdminOrStaff, (req, res) => {
  res.render("admin/scan");
});


// -------------------------------------------
// QR → MEAL ENTRY API (Admin Scanner)
// -------------------------------------------
router.post("/meal-entry", allowAdminOrStaff, async (req, res) => {
  try {
    const { usn } = req.body;

    if (!usn) {
      return res.json({ success: false, message: "Invalid QR scan!" });
    }

    const student = await Student.findOne({ usn });
    if (!student) {
      return res.json({ success: false, message: "Student not found!" });
    }

    // Time-based meal detection
    const now = new Date();
    const minutes = now.getHours() * 60 + now.getMinutes();

    let mealType = null;
    let price = 0;

    if (minutes >= 480 && minutes <= 570) { mealType = "breakfast"; price = 20; }
    else if (minutes >= 750 && minutes <= 870) { mealType = "lunch"; price = 40; }
    else if (minutes >= 1020 && minutes <= 1080) { mealType = "snacks"; price = 15; }
    else if (minutes >= 1200 && minutes <= 1290) { mealType = "dinner"; price = 40; }
    else {
      return res.json({ success: false, message: "Not a valid meal time!" });
    }

    // Prevent duplicates
    const start = new Date(); start.setHours(0,0,0,0);

    const existing = await MealLog.findOne({
      studentId: student._id,
      mealType,
      time: { $gte: start }
    });

    if (existing) {
      return res.json({ success: false, message: `Already taken ${mealType} today` });
    }

    // Save meal
    await MealLog.create({
      studentId: student._id,
      usn: student.usn,
      mealType,
      priceDeducted: price,
      time: now
    });

    // Deduct balance
    student.balance -= price;
    await student.save();

    res.json({
      success: true,
      message: `✔ ${mealType} recorded for ${student.name} — ₹${price} deducted`
    });

  } catch (err) {
    console.error("Meal entry error:", err);
    res.json({ success: false, message: "Server error" });
  }
});


// -------------------------------------------
// MEAL LOGS
// -------------------------------------------
router.get("/meal-logs", ensureLoggedIn, requireRole("admin"), async (req, res) => {
  const logs = await MealLog.find().sort({ time: -1 }).populate("studentId");
  res.render("admin/mealLogs", { logs });
});


// -------------------------------------------
// TODAY’S MEALS
// -------------------------------------------
router.get("/today-meals", allowAdminOrStaff, async (req, res) => {
  const start = new Date(); start.setHours(0,0,0,0);

  const logs = await MealLog.find({ time: { $gte: start } })
    .populate("studentId")
    .sort({ time: -1 });

  res.render("admin/todayMeals", { logs, count: logs.length });
});


// -------------------------------------------
// STUDENT REPORT
// -------------------------------------------
router.get("/student-report", ensureLoggedIn, requireRole("admin"), (req, res) => {
  res.render("admin/studentReportSearch", { error: null });
});

router.post("/student-report", ensureLoggedIn, requireRole("admin"), async (req, res) => {
  const { usn } = req.body;

  const student = await Student.findOne({ usn });
  if (!student) {
    return res.render("admin/studentReportSearch", { error: "Student not found!" });
  }

  const logs = await MealLog.find({ usn }).sort({ time: -1 });

  res.render("admin/studentReport", {
    student,
    logs,
    totalMeals: logs.length,
    totalSpent: logs.reduce((sum, log) => sum + (log.priceDeducted || 0), 0)
  });
});


// -------------------------------------------
// BALANCE MANAGEMENT
// -------------------------------------------
router.get("/balance", ensureLoggedIn, requireRole("admin"), async (req, res) => {
  const students = await Student.find().sort({ usn: 1 });
  res.render("admin/balance", { students });
});

router.get("/recharge/:id", ensureLoggedIn, requireRole("admin"), async (req, res) => {
  const student = await Student.findById(req.params.id);
  res.render("admin/recharge", { student, error: null, success: null });
});

router.post("/recharge/:id", ensureLoggedIn, requireRole("admin"), async (req, res) => {
  try {
    const { amount } = req.body;
    const student = await Student.findById(req.params.id);

    if (!amount || amount <= 0) {
      return res.render("admin/recharge", {
        student,
        error: "Enter valid amount!",
        success: null
      });
    }

    student.balance += Number(amount);
    await student.save();

    await RechargeHistory.create({
      studentId: student._id,
      usn: student.usn,
      name: student.name,
      amount: Number(amount)
    });

    res.render("admin/recharge", {
      student,
      success: `₹${amount} added successfully!`,
      error: null
    });

  } catch (err) {
    console.error(err);
    res.send("Server error");
  }
});

// -------------------------------------------
// RECHARGE HISTORY PAGE
// -------------------------------------------
router.get("/recharge-history", ensureLoggedIn, requireRole("admin"), async (req, res) => {
  try {
    const history = await RechargeHistory.find()
      .sort({ time: -1 });

    res.render("admin/rechargeHistory", {
      history
    });

  } catch (err) {
    console.error("Recharge history error:", err);
    res.send("Server error");
  }
});

// -------------------------------------------
module.exports = router;
