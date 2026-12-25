const cron = require("node-cron");
const moment = require("moment");
const Student = require("../models/Student");
const MealLog = require("../models/MealLog");
const { sendEmail, isEmailConfigured } = require("../services/emailService");
const { escapeHtml } = require("../utils/escapeHtml");
const { DEFAULT_TIMEZONE } = require("../services/configService");

// Monthly summary: 1st day of month at 00:00
cron.schedule(
  "0 0 1 * *",
  async () => {
    if (!isEmailConfigured()) {
      console.log("Skipping monthly summary emails: SMTP not configured.");
      return;
    }

    console.log("Running monthly summaries");
    try {
      const lastMonthStart = moment().subtract(1, "month").startOf("month").toDate();
      const lastMonthEnd = moment().subtract(1, "month").endOf("month").toDate();
      const students = await Student.find();

      for (const s of students) {
        if (!s.email) continue;
        try {
          const meals = await MealLog.find({
            studentId: s._id,
            time: { $gte: lastMonthStart, $lte: lastMonthEnd }
          });
          const total = meals.reduce((acc, m) => acc + (m.priceDeducted || 0), 0);

          const html = `<p>Hi ${escapeHtml(s.name)},</p>
            <p>In ${moment(lastMonthStart).format("MMMM YYYY")} you consumed ${meals.length} meals costing ₹${total}.</p>
            <p>Remaining balance: ₹${s.balance}</p>`;

          await sendEmail(s.email, "Monthly Mess Summary", html);
        } catch (err) {
          console.error(`Failed to send monthly summary to ${s.email}:`, err.message);
        }
      }
    } catch (err) {
      console.error("Monthly summary cron failed:", err);
    }
  },
  { timezone: DEFAULT_TIMEZONE }
);
