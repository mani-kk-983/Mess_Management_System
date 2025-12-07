// A simple config - could be stored in DB for admin changes
module.exports = {
  mealWindows: {
    breakfast: { start: "08:00", end: "09:30", cost: 30 },
    lunch:     { start: "12:30", end: "14:30", cost: 50 },
    snack:     { start: "17:00", end: "18:00", cost: 22 },
    dinner:    { start: "19:30", end: "21:30", cost: 50 }
  }
};
