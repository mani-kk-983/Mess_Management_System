// const Student = require('../models/Student');
// const Transaction = require('../models/Transaction');

// exports.studentList = async (req, res) => {
//   const students = await Student.find().sort('usn');
//   res.render('admin/students/list', { students });
// };

// exports.studentNewForm = (req, res) => res.render('admin/students/new');

// exports.studentCreate = async (req, res) => {
//   const { usn, name, email, phone } = req.body;
//   // Admin adds password (can email OTP to student)
//   const password = req.body.password || 'default123';
//   await Student.create({ usn, name, email, phone, password });
//   res.redirect('/admin/students');
// };

// exports.studentEditForm = async (req, res) => {
//   const student = await Student.findById(req.params.id);
//   res.render('admin/students/edit', { student });
// };

// exports.studentUpdate = async (req, res) => {
//   const { name, email, phone, balance } = req.body;
//   await Student.findByIdAndUpdate(req.params.id, { name, email, phone, balance });
//   res.redirect('/admin/students');
// };

// exports.studentDelete = async (req, res) => {
//   await Student.findByIdAndDelete(req.params.id);
//   res.redirect('/admin/students');
// };


// exports.topUpForm = async (req, res) => {
//   const student = await Student.findById(req.params.id);
//   res.render('admin/students/topup', { student });
// };

// exports.topUp = async (req, res) => {
//   const { amount, note } = req.body;
//   await Student.updateOne({ _id: req.params.id }, { $inc: { balance: Number(amount) }});
//   await Transaction.create({ student: req.params.id, amount: Number(amount), type: 'topup', note });
//   res.redirect('/admin/students');
// };

// // router.get('/students/:id/topup', ensureLoggedIn, requireRole('admin'), adminCtrl.topUpForm);
// // router.post('/students/:id/topup', ensureLoggedIn, requireRole('admin'), adminCtrl.topUp);
const Student = require('../models/Student');
const MealLog = require("../models/MealLog");
const RechargeHistory = require("../models/RechargeHistory");
const bcrypt = require("bcrypt");


// ------------------------------------------------------
// DASHBOARD (MealLog-powered)
// ------------------------------------------------------
exports.dashboard = async (req, res) => {
  try {
    const studentCount = await Student.countDocuments();

    // Today
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const logs = await MealLog.find({ time: { $gte: start } });

    const count = {
      breakfast: logs.filter(l => l.mealType === "breakfast").length,
      lunch: logs.filter(l => l.mealType === "lunch").length,
      snacks: logs.filter(l => l.mealType === "snacks").length,
      dinner: logs.filter(l => l.mealType === "dinner").length,
      total: logs.length
    };

    res.render("admin/dashboard", {
      adminName: req.session.user.name,
      studentCount,
      count
    });

  } catch (err) {
    console.error("Dashboard error:", err);
    res.render("admin/dashboard", {
      adminName: req.session.user.name,
      studentCount: 0,
      count: { breakfast: 0, lunch: 0, snacks: 0, dinner: 0, total: 0 }
    });
  }
};



// ------------------------------------------------------
// STUDENT MANAGEMENT
// ------------------------------------------------------
// exports.studentList = async (req, res) => {
//   const students = await Student.find().sort('usn');
//   res.render('admin/students/list', { students });
// };
exports.studentList = async (req, res) => {
  const students = await Student.find().sort('usn');
  res.render('students/list', { students });
};


exports.studentNewForm = (req, res) => {
  res.render('admin/students/new', { error: null });
};

exports.studentCreate = async (req, res) => {
  try {
    const { usn, name, email, phone } = req.body;
    let password = req.body.password || 'default123';

    // Hash password
    const hashed = await bcrypt.hash(password, 10);

    await Student.create({
      usn,
      name,
      email,
      phone,
      password: hashed,
      balance: 0
    });

    res.redirect('/admin/students');

  } catch (err) {
    console.error(err);
    res.render("admin/students/new", {
      error: "Error creating student!"
    });
  }
};


exports.studentEditForm = async (req, res) => {
  const student = await Student.findById(req.params.id);
  res.render('admin/students/edit', { student });
};


exports.studentUpdate = async (req, res) => {
  const { name, email, phone, balance } = req.body;

  await Student.findByIdAndUpdate(req.params.id, {
    name,
    email,
    phone,
    balance: Number(balance)
  });

  res.redirect('/admin/students');
};


exports.studentDelete = async (req, res) => {
  await Student.findByIdAndDelete(req.params.id);
  res.redirect('/admin/students');
};



// ------------------------------------------------------
// TOP-UP SECTION (Wallet Recharge)
// ------------------------------------------------------
exports.topUpForm = async (req, res) => {
  const student = await Student.findById(req.params.id);
  res.render('admin/students/topup', { student });
};


exports.topUp = async (req, res) => {
  try {
    const { amount, note } = req.body;

    const student = await Student.findById(req.params.id);
    if (!student) return res.send("Student not found");

    const amt = Number(amount);

    // Update wallet
    student.balance += amt;
    await student.save();

    // Log recharge history
    await RechargeHistory.create({
      studentId: student._id,
      usn: student.usn,
      name: student.name,
      amount: amt,
      note: note || "Admin Recharge"
    });

    res.redirect('/admin/students');

  } catch (err) {
    console.error(err);
    res.send("Error while adding balance");
  }
};
