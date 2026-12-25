const mongoose = require("mongoose");

const rechargeHistorySchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
  usn: { type: String, required: true },
  name: { type: String, required: true },
  amount: { type: Number, required: true },
  note: { type: String, default: "" },
  time: { type: Date, default: Date.now }
});

module.exports = mongoose.model("RechargeHistory", rechargeHistorySchema);
