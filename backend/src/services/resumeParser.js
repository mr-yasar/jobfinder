import pdfParse from 'pdf-parse'
import mammoth from 'mammoth'

export async function extractTextFromBuffer(buffer, mimetype) {
  if (mimetype === 'application/pdf') {
    const data = await pdfParse(buffer)
    return data.text
  }

  if (
    mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    mimetype === 'application/msword'
  ) {
    const result = await mammoth.extractRawText({ buffer })
    return result.value
  }

  throw new Error('Unsupported file type. Please upload a PDF or DOCX file.')
}

export function validateFileSize(buffer, maxSizeMB = 5) {
  const maxSizeBytes = maxSizeMB * 1024 * 1024
  if (buffer.length > maxSizeBytes) {
    throw new Error(`File too large. Maximum size is ${maxSizeMB}MB.`)
  }
}

export function validateFileType(mimetype) {
  const allowed = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword',
  ]
  if (!allowed.includes(mimetype)) {
    throw new Error('Invalid file type. Please upload a PDF or DOCX file.')
  }
}
