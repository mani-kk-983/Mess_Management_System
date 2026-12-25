const mongoose = require("mongoose");

const mealLogSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    required: true
  },

  usn: {
    type: String,
    required: true,
    trim: true
  },

  mealType: {
    type: String,
    enum: ["breakfast", "lunch", "snacks", "dinner"],
    required: true
  },

  priceDeducted: {
    type: Number,
    required: true
  },

  time: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("MealLog", mealLogSchema);
