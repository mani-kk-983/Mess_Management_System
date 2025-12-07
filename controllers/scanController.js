const mongoose = require('mongoose');
const Student = require('../models/Student');
const MealRecord = require('../models/MealRecord');
const Prebooking = require('../models/Prebooking');
const config = require('../services/configService');
const moment = require('moment'); // install if needed: npm i moment

function determineMealType(dateNow) {
  const timeStr = dateNow.format('HH:mm');
  for (const [meal, info] of Object.entries(config.mealWindows)) {
    if (timeStr >= info.start && timeStr <= info.end) return { meal, cost: info.cost };
  }
  return null;
}

// POST /staff/scan
exports.scanHandler = async (req, res) => {
  const { scanned } = req.body; // could be plain USN or JSON string
  let usn;
  try {
    const maybe = JSON.parse(scanned);
    usn = maybe.usn;
  } catch (e) {
    usn = scanned;
  }
  if (!usn) return res.status(400).json({ error: 'No USN' });

  const now = moment(); // server time
  const mealInfo = determineMealType(now);
  if (!mealInfo) return res.status(400).json({ error: 'Not in any meal window' });

  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const student = await Student.findOne({ usn }).session(session);
    if (!student) {
      await session.abortTransaction();
      return res.status(404).json({ error: 'Student not found' });
    }
    // prevent double-scan: check if meal for today already exists
    const startOfDay = now.clone().startOf('day').toDate();
    const endOfDay = now.clone().endOf('day').toDate();
    const existing = await MealRecord.findOne({
      student: student._id,
      mealType: mealInfo.meal,
      timestamp: { $gte: startOfDay, $lte: endOfDay }
    }).session(session);

    if (existing) {
      await session.abortTransaction();
      return res.status(409).json({ error: 'Already recorded for this meal today' });
    }

    // check for prebooking skip
    const prebook = await Prebooking.findOne({
      student: student._id,
      mealType: mealInfo.meal,
      date: { $gte: startOfDay, $lte: endOfDay },
      action: 'skip'
    }).session(session);

    if (prebook) {
      await session.abortTransaction();
      return res.json({ ok: true, message: 'Student has skipped this meal' });
    }

    // Deduction: ensure balance sufficient
    if (student.balance < mealInfo.cost) {
      await session.abortTransaction();
      return res.status(402).json({ error: 'Insufficient balance' });
    }

    // Create meal record & deduct
    const mealRecord = await MealRecord.create([{
      student: student._id,
      mealType: mealInfo.meal,
      cost: mealInfo.cost
    }], { session });

    // Update student balance
    await Student.updateOne({ _id: student._id }, { $inc: { balance: -mealInfo.cost } }).session(session);

    await session.commitTransaction();
    session.endSession();

    return res.json({ ok: true, meal: mealInfo.meal, cost: mealInfo.cost });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
};
