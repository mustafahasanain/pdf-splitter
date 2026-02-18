import { PDFDocument } from 'pdf-lib'
import fs from 'fs'

async function createPdf() {
    const doc = await PDFDocument.create()
    doc.addPage()
    doc.addPage()
    doc.addPage()
    doc.addPage() // 4 pages

    const page1 = doc.getPages()[0]
    page1.drawText('Page 1')

    const bytes = await doc.save()
    fs.writeFileSync('test.pdf', bytes)
    console.log('Created test.pdf with 4 pages')
}

createPdf()
