const PDFDocument = require("pdfkit");
const path = require("path");

// 🟢 Create branded PDF base layout
function createBrandedPDF(res, title) {
  const doc = new PDFDocument({ margin: 50 });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=${title}.pdf`);

  doc.pipe(res);

  // --- LOGO ---
//   const logoPath = path.join(__dirname, "../public/images/vtu-logo.png");
  const logoPath = path.join(__dirname, "../public/images/vtu logo.png");
  doc.image(logoPath, 40, 30, { width: 60 });

  // --- HEADER TEXT ---
  doc
    .fontSize(20)
    .fillColor("#1e7e34")
    .text("Mess Management System", 120, 40);

  doc
    .fontSize(11)
    .fillColor("black")
    .text("Managed by Spartans", 120, 62);

  // --- TITLE BAR ---
  doc.moveDown(3);
  doc
    .rect(50, 110, 500, 35)
    .fill("#1e7e34");

  doc
    .fillColor("white")
    .fontSize(18)
    .text(title, 60, 118);

  doc.fillColor("black");

  doc.moveDown(3);

  return doc;
}


module.exports = { createBrandedPDF };
