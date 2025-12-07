module.exports.drawTable = (doc, startX, startY, headers, rows) => {
  const columnCount = headers.length;
  const columnWidth = (500 - startX) / columnCount;
  const rowHeight = 25;

  // Header background
  doc.rect(startX, startY, columnWidth * columnCount, rowHeight)
     .fill("#e8f5e9");

  // Header text
  doc.fillColor("black").fontSize(12);
  headers.forEach((header, i) => {
    doc.text(header, startX + i * columnWidth + 5, startY + 7);
  });

  // Reset for rows
  doc.fillColor("black");

  let y = startY + rowHeight;

  rows.forEach((row) => {
    // Draw row border
    doc.rect(startX, y, columnWidth * columnCount, rowHeight).stroke();

    row.forEach((cell, i) => {
      doc.text(String(cell), startX + i * columnWidth + 5, y + 7);
    });

    y += rowHeight;
  });

  return y; // return final Y position
};
