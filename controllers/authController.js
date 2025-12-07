const Student = require('../models/Student');
const User = require('../models/User'); // admin/staff
const crypto = require('crypto');
const otpStore = new Map(); // simple in-memory store for OTPs (replace with Redis in prod)
const rateLimit = require('express-rate-limit');
const nodemailer = require('nodemailer');
require('dotenv').config();

// transporter (simple)
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

exports.studentLoginGet = (req, res) => {
  res.render('students/login');
};

exports.studentLoginPost = async (req, res) => {
  const { usn, password } = req.body;
  const student = await Student.findOne({ usn });
  if (!student) {
    return res.render('students/login', { error: 'Invalid credentials' });
  }
  const ok = await student.comparePassword(password);
  if (!ok) return res.render('students/login', { error: 'Invalid credentials' });

  // set session
  req.session.user = { id: student._id, role: 'student', usn: student.usn, name: student.name };
  res.redirect('/students/dashboard');
};

exports.logout = (req, res) => {
  req.session.destroy(err => {
    res.redirect('/');
  });
};

// ----------------- OTP endpoints -----------------
exports.requestOtp = async (req, res) => {
  const { usn } = req.body;
  const student = await Student.findOne({ usn });
  if (!student) return res.status(404).json({ error: 'USN not found' });

  // Rate-limit enforced by middleware (see app.js routes)
  const otp = String(Math.floor(100000 + Math.random() * 900000));
  const expires = Date.now() + 1000 * 60 * 10; // 10 minutes
  otpStore.set(student.email, { otp, expires });

  await transporter.sendMail({
    from: process.env.SMTP_USER,
    to: student.email,
    subject: 'MMS Password Reset OTP',
    html: `<p>Your OTP is <strong>${otp}</strong>. Expires in 10 minutes.</p>`
  });

  res.json({ ok: true, message: 'OTP sent to your email' });
};

exports.verifyOtpAndReset = async (req, res) => {
  const { usn, otp, newPassword } = req.body;
  const student = await Student.findOne({ usn });
  if (!student) return res.status(404).json({ error: 'USN not found' });

  const record = otpStore.get(student.email);
  if (!record || record.otp !== otp || record.expires < Date.now()) {
    return res.status(400).json({ error: 'Invalid/expired OTP' });
  }
  student.password = newPassword;
  await student.save();
  otpStore.delete(student.email);
  res.json({ ok: true });
};
