module.exports.drawTable = (doc, startX, startY, headers, rows) => {
  const columnCount = headers.length;
  const tableWidth = Math.min(500, doc.page.width - startX * 2);
  const columnWidth = tableWidth / columnCount;
  const rowHeight = 25;
  const bottomLimit = doc.page.height - 80;

  function drawHeader(y) {
    doc.rect(startX, y, tableWidth, rowHeight).fill("#e8f5e9");
    doc.fillColor("black").fontSize(11).font("Helvetica-Bold");
    headers.forEach((header, i) => {
      doc.text(String(header), startX + i * columnWidth + 5, y + 7, {
        width: columnWidth - 10,
        ellipsis: true
      });
    });
    doc.font("Helvetica");
  }

  let y = startY;
  if (y + rowHeight > bottomLimit) {
    doc.addPage();
    y = 50;
  }
  drawHeader(y);
  y += rowHeight;

  rows.forEach((row) => {
    if (y + rowHeight > bottomLimit) {
      doc.addPage();
      y = 50;
      drawHeader(y);
      y += rowHeight;
    }

    doc.rect(startX, y, tableWidth, rowHeight).stroke();
    doc.fillColor("black").fontSize(10);
    row.forEach((cell, i) => {
      doc.text(String(cell ?? ""), startX + i * columnWidth + 5, y + 7, {
        width: columnWidth - 10,
        ellipsis: true
      });
    });
    y += rowHeight;
  });

  doc.x = startX;
  doc.y = y + 10;
  return y;
};
