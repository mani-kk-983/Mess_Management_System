const PDFDocument = require("pdfkit");
const path = require("path");
const fs = require("fs");

function sanitizeFilename(name) {
  return String(name || "report")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_+/g, "_");
}

function createBrandedPDF(res, title) {
  const doc = new PDFDocument({ margin: 50 });
  const filename = sanitizeFilename(title) + ".pdf";

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);

  doc.pipe(res);

  const logoPath = path.join(__dirname, "../public/images/vtu logo.png");
  if (fs.existsSync(logoPath)) {
    doc.image(logoPath, 40, 30, { width: 60 });
  }

  doc
    .fontSize(20)
    .fillColor("#1e7e34")
    .text("Mess Management System", 120, 40);

  doc
    .fontSize(11)
    .fillColor("black")
    .text("Managed by Spartans", 120, 62);

  doc
    .rect(50, 110, 500, 35)
    .fill("#1e7e34");

  doc
    .fillColor("white")
    .fontSize(18)
    .text(title, 60, 118);

  doc.fillColor("black");
  doc.x = 50;
  doc.y = 165;

  return doc;
}

module.exports = { createBrandedPDF };
