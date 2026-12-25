const crypto = require("crypto");
const Student = require("../models/Student");
const { sendEmail, isEmailConfigured } = require("../services/emailService");

const otpStore = new Map(); // simple in-memory store for OTPs (replace with Redis in prod)

exports.studentLoginGet = (req, res) => {
  res.render("students/login", { error: null, success: null });
};

exports.studentLoginPost = async (req, res) => {
  try {
    const usn = (req.body.usn || "").trim();
    const password = req.body.password || "";
    const student = await Student.findOne({ usn });
    if (!student) {
      return res.render("students/login", { error: "Invalid credentials", success: null });
    }
    const ok = await student.comparePassword(password);
    if (!ok) {
      return res.render("students/login", { error: "Invalid credentials", success: null });
    }

    req.session.user = { id: student._id, role: "student", usn: student.usn, name: student.name };
    req.session.save(() => res.redirect("/students/dashboard"));
  } catch (err) {
    console.error("Student login error:", err);
    res.status(500).render("students/login", { error: "Server error", success: null });
  }
};

exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.redirect("/");
  });
};

// ----------------- OTP endpoints -----------------
exports.requestOtp = async (req, res) => {
  try {
    if (!isEmailConfigured()) {
      return res.status(503).json({ error: "Email service is not configured" });
    }

    const usn = (req.body.usn || "").trim();
    const student = await Student.findOne({ usn });
    if (!student) return res.status(404).json({ error: "USN not found" });

    const otp = String(crypto.randomInt(100000, 1000000));
    const expires = Date.now() + 1000 * 60 * 10; // 10 minutes
    otpStore.set(student.email, { otp, expires });

    await sendEmail(
      student.email,
      "MMS Password Reset OTP",
      `<p>Your OTP is <strong>${otp}</strong>. Expires in 10 minutes.</p>`
    );

    res.json({ ok: true, message: "OTP sent to your email" });
  } catch (err) {
    console.error("OTP request error:", err);
    res.status(500).json({ error: "Failed to send OTP" });
  }
};

exports.verifyOtpAndReset = async (req, res) => {
  try {
    const usn = (req.body.usn || "").trim();
    const { otp, newPassword } = req.body;
    if (!otp || !newPassword) {
      return res.status(400).json({ error: "OTP and new password are required" });
    }

    const student = await Student.findOne({ usn });
    if (!student) return res.status(404).json({ error: "USN not found" });

    const record = otpStore.get(student.email);
    if (!record || record.otp !== String(otp) || record.expires < Date.now()) {
      return res.status(400).json({ error: "Invalid/expired OTP" });
    }

    student.password = newPassword;
    await student.save();
    otpStore.delete(student.email);
    res.json({ ok: true });
  } catch (err) {
    console.error("OTP verify error:", err);
    res.status(500).json({ error: "Server error" });
  }
};
