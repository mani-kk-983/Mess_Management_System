const mongoose = require("mongoose");

const prebookingSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
  mealType: { type: String, enum: ["breakfast", "lunch", "snacks", "dinner"], required: true },
  date: { type: Date, required: true },
  action: { type: String, enum: ["book", "skip"], required: true },
  source: { type: String, enum: ["whatsapp", "web"], default: "web" }
}, { timestamps: true });

module.exports = mongoose.model("Prebooking", prebookingSchema);
