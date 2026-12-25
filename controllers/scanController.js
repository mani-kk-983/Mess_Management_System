const mongoose = require("mongoose");
const Student = require("../models/Student");
const MealRecord = require("../models/MealRecord");
const Prebooking = require("../models/Prebooking");
const { getCurrentMealWindow, getStartOfDayInTimezone } = require("../services/configService");

// POST /staff/scan
exports.scanHandler = async (req, res) => {
  const { scanned } = req.body; // could be plain USN or JSON string
  let usn;
  try {
    const maybe = JSON.parse(scanned);
    usn = maybe && maybe.usn ? String(maybe.usn).trim() : null;
  } catch (e) {
    usn = scanned ? String(scanned).trim() : null;
  }
  if (!usn) return res.status(400).json({ error: "No USN" });

  const mealInfo = getCurrentMealWindow();
  if (!mealInfo) return res.status(400).json({ error: "Not in any meal window" });

  const session = await mongoose.startSession();
  try {
    session.startTransaction();
    const student = await Student.findOne({ usn }).session(session);
    if (!student) {
      await session.abortTransaction();
      return res.status(404).json({ error: "Student not found" });
    }

    const startOfDay = getStartOfDayInTimezone();
    const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000 - 1);
    const existing = await MealRecord.findOne({
      student: student._id,
      mealType: mealInfo.mealType,
      timestamp: { $gte: startOfDay, $lte: endOfDay }
    }).session(session);

    if (existing) {
      await session.abortTransaction();
      return res.status(409).json({ error: "Already recorded for this meal today" });
    }

    const prebook = await Prebooking.findOne({
      student: student._id,
      mealType: mealInfo.mealType,
      date: { $gte: startOfDay, $lte: endOfDay },
      action: "skip"
    }).session(session);

    if (prebook) {
      await session.abortTransaction();
      return res.json({ ok: true, message: "Student has skipped this meal" });
    }

    if (student.balance < mealInfo.price) {
      await session.abortTransaction();
      return res.status(402).json({ error: "Insufficient balance" });
    }

    await MealRecord.create(
      [
        {
          student: student._id,
          mealType: mealInfo.mealType,
          cost: mealInfo.price
        }
      ],
      { session }
    );

    await Student.updateOne(
      { _id: student._id },
      { $inc: { balance: -mealInfo.price } }
    ).session(session);

    await session.commitTransaction();
    return res.json({ ok: true, meal: mealInfo.mealType, cost: mealInfo.price });
  } catch (err) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  } finally {
    await session.endSession();
  }
};
