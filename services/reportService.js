const PDFDocument = require("pdfkit");
const Excel = require("exceljs");
const MealLog = require("../models/MealLog");
const Student = require("../models/Student");

function sanitizeFilename(name) {
  return String(name || "report").replace(/[^a-zA-Z0-9._-]/g, "_");
}

function buildDateFilter(fromDate, toDate) {
  const filter = {};
  if (fromDate) {
    const start = new Date(fromDate);
    if (!Number.isNaN(start.getTime())) {
      start.setHours(0, 0, 0, 0);
      filter.$gte = start;
    }
  }
  if (toDate) {
    const end = new Date(toDate);
    if (!Number.isNaN(end.getTime())) {
      end.setHours(23, 59, 59, 999);
      filter.$lte = end;
    }
  }
  return Object.keys(filter).length > 0 ? { time: filter } : {};
}

exports.generateStudentPdf = async (studentId, fromDate, toDate, res) => {
  const student = await Student.findById(studentId);
  if (!student) {
    return res.status(404).send("Student not found");
  }

  const query = {
    studentId: student._id,
    ...buildDateFilter(fromDate, toDate)
  };
  const meals = await MealLog.find(query).sort({ time: 1 });

  const doc = new PDFDocument({ margin: 40 });
  const filename = sanitizeFilename(`${student.usn}_report.pdf`);
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  doc.pipe(res);

  doc.fontSize(20).text("Mess Report", { align: "center" });
  doc.moveDown();
  doc.fontSize(12).text(`Name: ${student.name}`);
  doc.text(`USN: ${student.usn}`);
  doc.text(`Period: ${fromDate || "All time"} - ${toDate || "Today"}`);
  doc.moveDown();

  const colX = [40, 240, 390];
  doc.fontSize(11).font("Helvetica-Bold");
  let y = doc.y;
  doc.text("Date", colX[0], y, { width: 190 });
  doc.text("Meal", colX[1], y, { width: 140 });
  doc.text("Cost", colX[2], y, { width: 120, align: "right" });
  y += 20;
  doc.font("Helvetica");

  let total = 0;
  for (const m of meals) {
    if (y > doc.page.height - 80) {
      doc.addPage();
      y = 40;
    }
    const cost = m.priceDeducted || 0;
    doc.text(new Date(m.time).toLocaleString("en-IN"), colX[0], y, { width: 190 });
    doc.text(String(m.mealType || "").toUpperCase(), colX[1], y, { width: 140 });
    doc.text(`Rs. ${cost}`, colX[2], y, { width: 120, align: "right" });
    total += cost;
    y += 18;
  }

  doc.moveDown();
  doc.font("Helvetica-Bold").text(`Total: Rs. ${total}`, colX[0], y + 10, {
    width: 470,
    align: "right"
  });

  doc.end();
};

exports.generateStudentExcel = async (studentId, fromDate, toDate, res) => {
  const student = await Student.findById(studentId);
  if (!student) {
    return res.status(404).send("Student not found");
  }

  const query = {
    studentId: student._id,
    ...buildDateFilter(fromDate, toDate)
  };
  const meals = await MealLog.find(query).sort({ time: 1 });

  const workbook = new Excel.Workbook();
  const sheet = workbook.addWorksheet("Meals");

  sheet.columns = [
    { header: "Date", key: "date", width: 25 },
    { header: "Meal", key: "meal", width: 15 },
    { header: "Cost", key: "cost", width: 10 }
  ];

  meals.forEach((m) =>
    sheet.addRow({
      date: m.time,
      meal: m.mealType,
      cost: m.priceDeducted || 0
    })
  );

  const filename = sanitizeFilename(`${student.usn}_report.xlsx`);
  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  await workbook.xlsx.write(res);
  res.end();
};
