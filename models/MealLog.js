// // const mongoose = require("mongoose");

// // const mealLogSchema = new mongoose.Schema({
// //   studentId: {
// //     type: mongoose.Schema.Types.ObjectId,
// //     ref: "Student",
// //     required: true
// //   },

// //   usn: {
// //     type: String,
// //     required: true
// //   },

// //   mealType: {
// //     type: String,   // Breakfast, Lunch, Snacks, Dinner
// //     required: true
// //   },

// //   priceDeducted: {
// //     type: Number,
// //     required: true
// //   },

// //   time: {
// //     type: Date,
// //     default: Date.now
// //   }
// // });

// // module.exports = mongoose.model("MealLog", mealLogSchema);
// const mongoose = require("mongoose");

// const mealLogSchema = new mongoose.Schema(
//   {
//     studentId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Student",
//       required: true
//     },

//     usn: {
//       type: String,
//       required: true,
//       trim: true
//     },

//     studentName: {
//       type: String,
//       required: true,
//       trim: true
//     },

//     mealType: {
//       type: String,
//       enum: ["breakfast", "lunch", "dinner", "snacks"],
//       required: true
//     },

//     amountDeducted: {
//       type: Number,
//       required: true
//     },

//     date: {
//       type: Date,
//       default: Date.now
//     }
//   },
//   {
//     timestamps: true // adds createdAt and updatedAt
//   }
// );

// module.exports = mongoose.model("MealLog", mealLogSchema);

const mongoose = require("mongoose");

const mealLogSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    required: true
  },

  usn: {
    type: String,
    required: true
  },

  mealType: {
    type: String,   // breakfast, lunch, snacks, dinner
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
