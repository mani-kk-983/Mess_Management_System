const Prebooking = require('../models/Prebooking');
const Student = require('../models/Student');
const { sendWhatsApp } = require('../services/twilioService');
const moment = require('moment');

function normalizeText(text) {
  return (text || '').toLowerCase().replace(/[^\w\s-:]/g, ' ').trim();
}

function parseCommand(text) {
  text = normalizeText(text);
  // Patterns we support: skip book + meal + date/word (tomorrow)
  // Examples: "skip lunch tomorrow", "book dinner 2025-10-02", "book breakfast 2 oct"
  const tokens = text.split(/\s+/);
  let action = tokens[0]; // skip | book
  if (!['skip','book','cancel'].includes(action)) {
    // try forgiving: if text starts with 'i want to skip'
    if (text.includes('skip')) action = 'skip';
    else if (text.includes('book')) action = 'book';
    else return null;
  }

  // meal detection
  const mealMap = { b: 'breakfast', breakfast: 'breakfast', l: 'lunch', lunch: 'lunch', snacks: 'snacks', snack: 'snacks', evening: 'snacks', dinner: 'dinner' };
  let meal = Object.keys(mealMap).find(k => text.includes(k));
  if (meal) meal = mealMap[meal];
  else meal = 'lunch'; // default guess

  // date detection
  let date = null;
  if (text.includes('tomorrow')) date = moment().add(1, 'day').startOf('day');
  else {
    // try YYYY-MM-DD
    const m = text.match(/(\d{4}-\d{2}-\d{2})/);
    if (m) date = moment(m[1], 'YYYY-MM-DD');
    else {
      // try dd mmm e.g., 2 oct or 02-10
      const m2 = text.match(/(\d{1,2}\s\w{3,9})/);
      if (m2) date = moment(m2[1], ['D MMM','DD MMM','D MMMM']);
    }
  }
  if (!date || !date.isValid()) date = moment().startOf('day'); // default to today

  return { action, mealType: meal, date: date.toDate() };
}

exports.whatsappWebhook = async (req, res) => {
  const from = req.body.From?.replace('whatsapp:',''); // sender phone
  const body = req.body.Body || '';
  // Map phone to student (phone must be stored for student)
  const student = await Student.findOne({ phone: from });
  if (!student) {
    // reply asking to register phone
    await sendWhatsApp(from, 'Phone not recognized. Please register your WhatsApp number in the college portal.');
    return res.sendStatus(200);
  }

  const cmd = parseCommand(body);
  if (!cmd) {
    await sendWhatsApp(from, "Couldn't parse. Example: 'skip lunch tomorrow' or 'book dinner 2025-10-02'");
    return res.sendStatus(200);
  }

  // Save prebooking
  await Prebooking.create({
    student: student._id,
    mealType: cmd.mealType,
    date: cmd.date,
    action: cmd.action,
    source: 'whatsapp'
  });

  await sendWhatsApp(from, `Got it — ${cmd.action} for ${cmd.mealType} on ${moment(cmd.date).format('YYYY-MM-DD')}`);
  res.sendStatus(200);
};
