import { getRiskLevel, RISK_META } from './risk'
import type { Dataset, TxRecord } from './types'

export const MAX_UPLOAD_BYTES = 200 * 1024 * 1024
const CHUNK_SIZE = 25000

export class CsvValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'CsvValidationError'
  }
}

function clean(value: string) {
  return value.trim().replace(/^"(.*)"$/, '$1').trim()
}

const yieldToBrowser = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

export async function parseSubmissionCsv(file: File, onProgress?: (progress: number) => void): Promise<Dataset> {
  if (!file.name.toLowerCase().endsWith('.csv')) {
    throw new CsvValidationError(`"${file.name}" is not a CSV file. Upload a .csv file.`)
  }
  if (file.size === 0) throw new CsvValidationError('The selected file is empty.')
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new CsvValidationError('The file exceeds the 200 MB upload limit.')
  }

  const text = (await file.text()).replace(/^\uFEFF/, '')
  const lines = text.split(/\r?\n/)
  const header = (lines[0] ?? '').split(',').map(clean)
  const lowered = header.map((column) => column.toLowerCase())
  const idIndex = lowered.indexOf('transactionid')
  const probIndex = lowered.indexOf('isfraud')

  if (idIndex === -1 || probIndex === -1) {
    const missing = [idIndex === -1 && 'TransactionID', probIndex === -1 && 'isFraud'].filter(Boolean).join(' and ')
    throw new CsvValidationError(
      `Missing required column ${missing}. Found: ${header.filter(Boolean).join(', ') || 'no header'}.`,
    )
  }

  const records: TxRecord[] = []
  const issues: string[] = []
  const seen = new Set<string>()
  let skipped = 0
  let duplicates = 0
  let totalRows = 0
  let binaryOnly = true

  for (let start = 1; start < lines.length; start += CHUNK_SIZE) {
    const end = Math.min(lines.length, start + CHUNK_SIZE)
    for (let i = start; i < end; i++) {
      const line = lines[i]
      if (!line || !line.trim()) continue
      totalRows++
      const cells = line.split(',')
      const id = clean(cells[idIndex] ?? '')
      const rawProbability = clean(cells[probIndex] ?? '')
      const probability = rawProbability === '' ? Number.NaN : Number(rawProbability)

      if (!id) {
        skipped++
        if (issues.length < 5) issues.push(`Line ${i + 1}: missing TransactionID.`)
        continue
      }
      if (!Number.isFinite(probability) || probability < 0 || probability > 1) {
        skipped++
        if (issues.length < 5) issues.push(`Line ${i + 1}: isFraud "${rawProbability}" is not a value between 0 and 1.`)
        continue
      }
      if (seen.has(id)) duplicates++
      seen.add(id)
      if (probability !== 0 && probability !== 1) binaryOnly = false

      const numericId = Number(id)
      records.push({
        id,
        idNum: Number.isFinite(numericId) ? numericId : i,
        probability,
        risk: getRiskLevel(probability),
        source: 'upload',
        line: i + 1,
      })
    }
    onProgress?.(end / lines.length)
    await yieldToBrowser()
  }

  if (records.length === 0) {
    throw new CsvValidationError(
      totalRows === 0 ? 'The file has a header but no data rows.' : 'No valid rows found. isFraud values must be between 0 and 1.',
    )
  }

  return {
    records,
    issues,
    meta: {
      fileName: file.name,
      fileSize: file.size,
      importedAt: Date.now(),
      totalRows,
      validRows: records.length,
      skippedRows: skipped,
      duplicateIds: duplicates,
      binaryOnly: binaryOnly && records.length > 0,
    },
  }
}

export function exportRecordsCsv(records: readonly TxRecord[], fileName: string) {
  const parts: string[] = ['TransactionID,Fraud_Probability,Risk_Level,Status,Source\n']
  let buffer = ''
  for (let i = 0; i < records.length; i++) {
    const record = records[i]
    const meta = RISK_META[record.risk]
    buffer += `${record.id},${record.probability},${meta.short},${meta.status},${
      record.source === 'model' ? 'Live model prediction' : 'Uploaded prediction data'
    }\n`
    if (buffer.length > 1_000_000) {
      parts.push(buffer)
      buffer = ''
    }
  }
  parts.push(buffer)

  const url = URL.createObjectURL(new Blob(parts, { type: 'text/csv;charset=utf-8' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
