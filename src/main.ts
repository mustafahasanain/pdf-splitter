import './style.css'
import { PDFDocument } from 'pdf-lib'
import JSZip from 'jszip'

// State
let currentFile: File | null = null
let currentPdfDoc: PDFDocument | null = null
let totalPages = 0

// DOM Elements
const uploadSection = document.getElementById('upload-section') as HTMLDivElement
const fileInput = document.getElementById('file-input') as HTMLInputElement
const settingsSection = document.getElementById('settings-section') as HTMLDivElement
const resultsSection = document.getElementById('results-section') as HTMLDivElement
const processingState = document.getElementById('processing-state') as HTMLDivElement
const fileNameEl = document.getElementById('file-name') as HTMLSpanElement
const pageCountEl = document.getElementById('page-count') as HTMLSpanElement
const removeFileBtn = document.getElementById('remove-file-btn') as HTMLButtonElement
const splitBtn = document.getElementById('split-btn') as HTMLButtonElement
const splitCountInput = document.getElementById('split-count') as HTMLInputElement
const splitSummary = document.getElementById('split-summary') as HTMLParagraphElement
const downloadZipBtn = document.getElementById('download-zip-btn') as HTMLButtonElement
const filesList = document.getElementById('files-list') as HTMLDivElement
const resetBtn = document.getElementById('reset-btn') as HTMLButtonElement
const errorMessage = document.getElementById('error-message') as HTMLDivElement

// Event Listeners
uploadSection.addEventListener('click', () => fileInput.click())
uploadSection.addEventListener('dragover', (e) => {
  e.preventDefault()
  uploadSection.classList.add('drag-active')
})
uploadSection.addEventListener('dragleave', () => {
  uploadSection.classList.remove('drag-active')
})
uploadSection.addEventListener('drop', (e) => {
  e.preventDefault()
  uploadSection.classList.remove('drag-active')
  if (e.dataTransfer?.files?.length) {
    handleFile(e.dataTransfer.files[0])
  }
})
fileInput.addEventListener('change', () => {
  if (fileInput.files?.length) {
    handleFile(fileInput.files[0])
  }
})

removeFileBtn.addEventListener('click', resetState)
resetBtn.addEventListener('click', resetState)

splitCountInput.addEventListener('input', updateSplitSummary)

splitBtn.addEventListener('click', async () => {
  const count = parseInt(splitCountInput.value)
  if (!count || count <= 0) {
    showError('Please enter a valid page number.')
    return
  }
  if (count >= totalPages) {
    showError(`Split count must be less than total pages (${totalPages}).`)
    return
  }

  await splitPdf(count)
})

// Logic
async function handleFile(file: File) {
  if (file.type !== 'application/pdf') {
    showError('Please upload a PDF file.')
    return
  }

  try {
    const arrayBuffer = await file.arrayBuffer()
    currentPdfDoc = await PDFDocument.load(arrayBuffer)
    totalPages = currentPdfDoc.getPageCount()
    currentFile = file

    // Update UI
    fileNameEl.textContent = file.name
    pageCountEl.textContent = `${totalPages} pages`

    uploadSection.classList.add('hidden')
    settingsSection.classList.remove('hidden')
    errorMessage.classList.add('hidden')

    // Reset split input
    splitCountInput.value = ''
    splitSummary.textContent = 'Enter the number of pages for each split file.'

  } catch (err) {
    console.error(err)
    showError('Failed to load PDF. It might be corrupted or password protected.')
  }
}

function updateSplitSummary() {
  const count = parseInt(splitCountInput.value)
  if (!count || count <= 0) {
    splitSummary.textContent = 'Enter the number of pages for each split file.'
    return
  }

  const numFiles = Math.ceil(totalPages / count)
  splitSummary.textContent = `This will create ${numFiles} file${numFiles > 1 ? 's' : ''}.`
}

async function splitPdf(pagesPerSplit: number) {
  if (!currentPdfDoc || !currentFile) return

  // UI State: Processing
  settingsSection.classList.add('hidden')
  processingState.classList.remove('hidden')

  try {
    const zip = new JSZip()
    const originalName = currentFile.name.replace('.pdf', '')
    const generatedFiles = []

    for (let i = 0; i < totalPages; i += pagesPerSplit) {
      const subDoc = await PDFDocument.create()
      const endPage = Math.min(i + pagesPerSplit, totalPages)
      const pageIndices = Array.from({ length: endPage - i }, (_, k) => i + k)

      const copiedPages = await subDoc.copyPages(currentPdfDoc, pageIndices)
      copiedPages.forEach((page) => subDoc.addPage(page))

      const pdfBytes = await subDoc.save()
      const partNum = Math.floor(i / pagesPerSplit) + 1
      const filename = `${originalName}_part${partNum}.pdf`

      // Add to ZIP
      zip.file(filename, pdfBytes)

      // Store for list
      const blob = new Blob([pdfBytes as any], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      generatedFiles.push({ filename, url })
    }

    // Generate ZIP blob
    const zipContent = await zip.generateAsync({ type: 'blob' })
    const zipUrl = URL.createObjectURL(zipContent)

    setupResults(generatedFiles, zipUrl, `${originalName}_split.zip`)

  } catch (err) {
    console.error(err)
    showError('An error occurred while splitting the PDF.')
    settingsSection.classList.remove('hidden')
    processingState.classList.add('hidden')
  }
}

function setupResults(files: { filename: string, url: string }[], zipUrl: string, zipName: string) {
  processingState.classList.add('hidden')
  resultsSection.classList.remove('hidden')

  // Setup ZIP button
  downloadZipBtn.onclick = () => {
    const a = document.createElement('a')
    a.href = zipUrl
    a.download = zipName
    a.click()
  }

  // Setup List
  filesList.innerHTML = ''
  files.forEach(file => {
    const div = document.createElement('div')
    div.className = 'file-item'

    div.innerHTML = `
      <span class="file-name">${file.filename}</span>
      <a href="${file.url}" download="${file.filename}" class="download-link">Download</a>
    `
    filesList.appendChild(div)
  })
}

function resetState() {
  currentFile = null
  currentPdfDoc = null
  totalPages = 0

  fileInput.value = ''

  uploadSection.classList.remove('hidden')
  settingsSection.classList.add('hidden')
  resultsSection.classList.add('hidden')
  processingState.classList.add('hidden')
  errorMessage.classList.add('hidden')
}

function showError(msg: string) {
  errorMessage.textContent = msg
  errorMessage.classList.remove('hidden')
  setTimeout(() => {
    errorMessage.classList.add('hidden')
  }, 5000)
}
