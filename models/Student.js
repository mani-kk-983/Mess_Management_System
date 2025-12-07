const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const studentSchema = new mongoose.Schema({
  usn: { 
    type: String, 
    required: true, 
    unique: true,
    trim: true 
  },
  name: { 
    type: String, 
    required: true,
    trim: true 
  },
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    trim: true 
  },
  phone: { 
    type: String, 
    unique: true, 
    sparse: true,
    trim: true 
  },

  // Password (hashed)
  password: { 
    type: String, 
    required: true 
  },

  // Meal Balance
  balance: { 
    type: Number, 
    default: 50000  // ₹500 starting balance for demo
  },

  // QR code stored as Base64 (image)
  qrCode: { 
    type: String 
  },

  // For RBAC (Role Based Access Control)
  role: { 
    type: String, 
    default: "student"
  }

}, { timestamps: true });


// --------------------------
// 📌 Hash password before saving
// --------------------------
studentSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  
  try {
    this.password = await bcrypt.hash(this.password, 10);
    next();
  } catch (err) {
    next(err);
  }
});


// --------------------------
// 📌 Compare password method (for login)
// --------------------------
studentSchema.methods.comparePassword = function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};


module.exports = mongoose.model("Student", studentSchema);
