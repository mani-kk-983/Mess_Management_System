const cron = require('node-cron');
const Student = require('../models/Student');
const MealRecord = require('../models/MealRecord');
const reports = require('../services/reportService');
const { sendEmail } = require('../services/emailService');
const moment = require('moment');

// Monthly summary: 1st day of month at 00:00
cron.schedule('0 0 1 * *', async () => {
  console.log('Running monthly summaries');
  const lastMonthStart = moment().subtract(1,'month').startOf('month').toDate();
  const lastMonthEnd = moment().subtract(1,'month').endOf('month').toDate();

  const students = await Student.find();
  for (const s of students) {
    // Generate PDF stream to buffer or temp file — here simple: generate and send via buffer
    // Simplify: call reportService to stream to response — but for email we need buffer. Implement a buffer-producing function in reportService for production.
    // For demo: create a small summary email with counts
    const meals = await MealRecord.find({ student: s._id, timestamp: { $gte: lastMonthStart, $lte: lastMonthEnd }});
    const total = meals.reduce((acc,m)=>acc+m.cost,0);

    const html = `<p>Hi ${s.name},</p>
      <p>In ${moment(lastMonthStart).format('MMMM YYYY')} you consumed ${meals.length} meals costing ₹${total}.</p>
      <p>Remaining balance: ₹${s.balance}</p>`;

    await sendEmail(s.email, 'Monthly Mess Summary', html);
  }
});
