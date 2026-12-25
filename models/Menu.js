const mongoose = require("mongoose");

const menuSchema = new mongoose.Schema({
  mealType: { type: String, enum: ["breakfast", "lunch", "snacks", "dinner"], required: true },
  items: [String], // list of food items
  date: { type: Date, required: true }
}, { timestamps: true });

module.exports = mongoose.model("Menu", menuSchema);
