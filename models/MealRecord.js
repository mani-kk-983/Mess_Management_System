const mongoose = require("mongoose");

const mealRecordSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
  mealType: { type: String, enum: ["breakfast", "lunch", "snacks", "dinner"], required: true },
  cost: { type: Number, required: true },
  timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model("MealRecord", mealRecordSchema);
