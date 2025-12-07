const PDFDocument = require('pdfkit');
const Excel = require('exceljs');
const MealRecord = require('../models/MealRecord');
const Student = require('../models/Student');

exports.generateStudentPdf = async (studentId, fromDate, toDate, res) => {
  const student = await Student.findById(studentId);
  const meals = await MealRecord.find({
    student: studentId,
    timestamp: { $gte: new Date(fromDate), $lte: new Date(toDate) }
  }).sort('timestamp');

  const doc = new PDFDocument({ margin: 30 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=${student.usn}_report.pdf`);
  doc.pipe(res);

  doc.fontSize(20).text('Mess Report', { align: 'center' });
  doc.moveDown();
  doc.fontSize(12).text(`Name: ${student.name}`);
  doc.text(`USN: ${student.usn}`);
  doc.text(`Period: ${fromDate} - ${toDate}`);
  doc.moveDown();

  // Table header
  doc.fontSize(12).text('Date', { continued: true, width: 150 });
  doc.text('Meal', { continued: true, width: 150 });
  doc.text('Cost', { align: 'right' });
  doc.moveDown();

  let total = 0;
  meals.forEach(m => {
    doc.text(new Date(m.timestamp).toLocaleString(), { continued: true, width: 150 });
    doc.text(m.mealType, { continued: true, width: 150 });
    doc.text(`₹${m.cost}`, { align: 'right' });
    total += m.cost;
  });

  doc.moveDown();
  doc.text(`Total: ₹${total}`, { align: 'right' });

  doc.end();
};


exports.generateStudentExcel = async (studentId, fromDate, toDate, res) => {
  const student = await Student.findById(studentId);
  const meals = await MealRecord.find({
    student: studentId,
    timestamp: { $gte: new Date(fromDate), $lte: new Date(toDate) }
  }).sort('timestamp');

  const workbook = new Excel.Workbook();
  const sheet = workbook.addWorksheet('Meals');

  sheet.columns = [
    { header: 'Date', key: 'date', width: 25 },
    { header: 'Meal', key: 'meal', width: 15 },
    { header: 'Cost', key: 'cost', width: 10 }
  ];

  meals.forEach(m => sheet.addRow({
    date: m.timestamp,
    meal: m.mealType,
    cost: m.cost
  }));

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename=${student.usn}_report.xlsx`);
  await workbook.xlsx.write(res);
  res.end();
};

