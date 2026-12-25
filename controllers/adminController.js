const mongoose = require("mongoose");
const Student = require("../models/Student");
const MealLog = require("../models/MealLog");
const RechargeHistory = require("../models/RechargeHistory");
const Transaction = require("../models/Transaction");
const { getStartOfDayInTimezone } = require("../services/configService");

// ------------------------------------------------------
// DASHBOARD (MealLog-powered)
// ------------------------------------------------------
exports.dashboard = async (req, res) => {
  try {
    const studentCount = await Student.countDocuments();
    const start = getStartOfDayInTimezone();
    const logs = await MealLog.find({ time: { $gte: start } });

    const count = {
      breakfast: logs.filter((l) => l.mealType === "breakfast").length,
      lunch: logs.filter((l) => l.mealType === "lunch").length,
      snacks: logs.filter((l) => l.mealType === "snacks").length,
      dinner: logs.filter((l) => l.mealType === "dinner").length,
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
exports.studentList = async (req, res, next) => {
  try {
    const students = await Student.find().sort("usn");
    res.render("students/list", { students });
  } catch (err) {
    next(err);
  }
};

exports.studentNewForm = (req, res) => {
  res.redirect("/admin/add-student");
};

exports.studentCreate = async (req, res) => {
  try {
    const usn = (req.body.usn || "").trim();
    const name = (req.body.name || "").trim();
    const email = (req.body.email || "").trim();
    const phone = (req.body.phone || "").trim() || undefined;
    const password = req.body.password || "";

    if (!usn || !name || !email || !password) {
      return res.status(400).render("admin/addStudent", {
        error: "USN, name, email, and password are required.",
        success: null
      });
    }

    const exists = await Student.findOne({ $or: [{ usn }, { email }] });
    if (exists) {
      return res.status(409).render("admin/addStudent", {
        error: "A student with that USN or email already exists.",
        success: null
      });
    }

    // Pass plaintext password; Student pre('save') hook hashes it once
    await Student.create({
      usn,
      name,
      email,
      phone,
      password
    });

    res.redirect("/admin/students");
  } catch (err) {
    console.error("Create student error:", err);
    const errorMsg =
      err.code === 11000
        ? "A student with that USN, email, or phone already exists."
        : "Error creating student!";
    res.status(500).render("admin/addStudent", {
      error: errorMsg,
      success: null
    });
  }
};

exports.studentEditForm = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).send("Student not found");
    }
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).send("Student not found");
    }
    res.render("admin/editStudent", { student, error: null });
  } catch (err) {
    next(err);
  }
};

exports.studentUpdate = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).send("Student not found");
    }

    const name = (req.body.name || "").trim();
    const email = (req.body.email || "").trim();
    const phone = (req.body.phone || "").trim() || undefined;
    const balance = Number(req.body.balance);

    if (!name || !email || !Number.isFinite(balance) || balance < 0) {
      const student = await Student.findById(req.params.id);
      if (!student) return res.status(404).send("Student not found");
      return res.status(400).render("admin/editStudent", {
        student,
        error: "Please enter a valid name, email, and non-negative balance."
      });
    }

    const update = { name, email, balance };
    if (phone !== undefined) {
      update.phone = phone;
    } else {
      update.$unset = { phone: 1 };
    }

    const updated = await Student.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true
    });

    if (!updated) {
      return res.status(404).send("Student not found");
    }

    res.redirect("/admin/students");
  } catch (err) {
    if (err.code === 11000) {
      const student = await Student.findById(req.params.id).catch(() => null);
      if (student) {
        return res.status(409).render("admin/editStudent", {
          student,
          error: "Email or phone is already in use by another student."
        });
      }
    }
    next(err);
  }
};

exports.studentDelete = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).send("Student not found");
    }
    await Student.findByIdAndDelete(req.params.id);
    res.redirect("/admin/students");
  } catch (err) {
    next(err);
  }
};

// ------------------------------------------------------
// TOP-UP SECTION (Wallet Recharge)
// ------------------------------------------------------
exports.topUpForm = (req, res) => {
  res.redirect(`/admin/recharge/${encodeURIComponent(req.params.id)}`);
};

exports.topUp = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).send("Student not found");
    }

    const amt = Number(req.body.amount);
    const note = (req.body.note || "").trim() || "Admin Recharge";

    if (!Number.isFinite(amt) || amt <= 0) {
      return res.status(400).send("Enter a valid positive amount");
    }

    const student = await Student.findByIdAndUpdate(
      req.params.id,
      { $inc: { balance: amt } },
      { new: true }
    );
    if (!student) return res.status(404).send("Student not found");

    await RechargeHistory.create({
      studentId: student._id,
      usn: student.usn,
      name: student.name,
      amount: amt,
      note
    });

    await Transaction.create({
      studentId: student._id,
      type: "credit",
      amount: amt,
      description: note
    });

    res.redirect("/admin/students");
  } catch (err) {
    console.error("Top-up error:", err);
    res.status(500).send("Error while adding balance");
  }
};
