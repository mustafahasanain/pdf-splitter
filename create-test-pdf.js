const { PDFDocument } = require('pdf-lib');
const fs = require('fs');

async function createPdf() {
    const doc = await PDFDocument.create();
    const page = doc.addPage();
    page.drawText('Page 1');
    doc.addPage();
    doc.addPage();
    doc.addPage(); // 4 pages total

    const bytes = await doc.save();
    fs.writeFileSync('test.pdf', bytes);
    console.log('Created test.pdf with 4 pages');
}

createPdf();
