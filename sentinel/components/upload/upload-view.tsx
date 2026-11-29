'use client'

import { useRef, useState, type DragEvent } from 'react'
import Link from 'next/link'
import { AlertTriangle, ArrowRight, CheckCircle2, FileSpreadsheet, Info, Loader2, Trash2, UploadCloud } from 'lucide-react'
import { toast } from 'sonner'
import { RiskDoughnut, RiskLegend } from '@/components/charts'
import { useSentinelData } from '@/components/providers/data-provider'
import { PageHeader } from '@/components/shared/page-header'
import { Panel } from '@/components/shared/panel'
import { CsvValidationError, MAX_UPLOAD_BYTES, parseSubmissionCsv } from '@/lib/csv'
import { formatBytes, formatDateTime, formatInteger, formatPercent } from '@/lib/risk'
import { cn } from '@/lib/utils'

export function UploadView() {
  const { dataset, stats, loadDataset, clearDataset } = useSentinelData()
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [progress, setProgress] = useState<number | null>(null)
  const [fileName, setFileName] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleFile = async (file: File | undefined) => {
    if (!file || progress !== null) return
    setError(null)
    setFileName(file.name)
    setProgress(0)
    try {
      const result = await parseSubmissionCsv(file, setProgress)
      loadDataset(result)
      toast.success(`Imported ${formatInteger(result.meta.validRows)} records`, { description: file.name })
      if (result.issues.length) toast.warning('Imported with warnings', { description: result.issues[0] })
    } catch (err) {
      const message = err instanceof CsvValidationError || err instanceof Error ? err.message : 'Could not read the file.'
      setError(message)
      toast.error('Upload failed', { description: message })
    } finally {
      setProgress(null)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    setDragging(false)
    if (event.dataTransfer.files.length > 1) toast.info('Only the first file will be imported')
    handleFile(event.dataTransfer.files[0])
  }

  const remove = () => {
    clearDataset()
    toast.success('Imported dataset removed')
  }

  const loading = progress !== null
  const meta = dataset?.meta
  const upload = stats.upload

  return (
    <>
      <PageHeader
        eyebrow="Data"
        title="Dataset Upload"
        description="Import your Kaggle submission file (e.g. submission_1_0.9471.csv) to analyse its fraud probability scores across the platform."
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
          <div
            role="button"
            tabIndex={0}
            aria-label="Upload CSV file. Drag and drop or press Enter to browse."
            aria-busy={loading}
            onClick={() => !loading && inputRef.current?.click()}
            onKeyDown={(event) => {
              if ((event.key === 'Enter' || event.key === ' ') && !loading) {
                event.preventDefault()
                inputRef.current?.click()
              }
            }}
            onDragOver={(event) => {
              event.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={cn(
              'glass-card group relative flex min-h-[320px] cursor-pointer flex-col items-center justify-center gap-5 overflow-hidden border-2 border-dashed p-8 text-center transition-all focus-visible:outline-none',
              dragging ? 'border-cyan bg-cyan/[0.06] shadow-[0_0_60px_-12px_rgb(57_217_242_/_0.5)]' : 'border-primary/25 hover:border-primary/50 focus-visible:border-primary',
              loading && 'cursor-progress',
            )}
          >
            <div className="bg-grid pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
            <input
              ref={inputRef}
              type="file"
              accept=".csv,text/csv"
              className="sr-only"
              tabIndex={-1}
              onChange={(event) => handleFile(event.target.files?.[0])}
            />
            <div className="relative">
              <div className="absolute inset-0 rounded-2xl bg-primary/30 blur-xl transition-opacity group-hover:opacity-100" aria-hidden="true" />
              <div className="relative flex size-16 items-center justify-center rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/25 to-cyan/10">
                {loading ? <Loader2 className="size-7 animate-spin text-cyan" aria-hidden="true" /> : <UploadCloud className="size-7 text-cyan transition-transform group-hover:-translate-y-0.5" aria-hidden="true" />}
              </div>
            </div>

            {loading ? (
              <div className="relative w-full max-w-sm">
                <p className="text-sm font-semibold">Parsing {fileName}</p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-gradient-to-r from-primary to-cyan transition-[width] duration-200" style={{ width: `${Math.round(progress * 100)}%` }} />
                </div>
                <p className="mt-2 font-mono text-xs text-muted-foreground tabular-nums">{Math.round(progress * 100)}%</p>
              </div>
            ) : (
              <div className="relative">
                <p className="text-base font-semibold">
                  Drop your CSV here or <span className="text-primary">browse files</span>
                </p>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Required columns: <code className="font-mono text-foreground/90">TransactionID</code>, <code className="font-mono text-foreground/90">isFraud</code> · up to {formatBytes(MAX_UPLOAD_BYTES)}
                </p>
              </div>
            )}
          </div>

          {error && (
            <div role="alert" className="flex gap-3 rounded-xl border border-risk-high/30 bg-risk-high/[0.07] p-4">
              <AlertTriangle className="mt-0.5 size-5 shrink-0 text-risk-high" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-risk-high">CSV validation failed</p>
                <p className="mt-1 text-xs leading-relaxed text-foreground/80">{error}</p>
              </div>
            </div>
          )}

          <div className="flex gap-3 rounded-xl border border-primary/20 bg-primary/[0.06] p-4">
            <Info className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
            <div className="text-xs leading-relaxed text-foreground/80">
              <p className="text-sm font-semibold text-foreground">Imported prediction data</p>
              <p className="mt-1">
                In submission files <code className="font-mono">isFraud</code> holds decimal probability scores between 0 and 1 (binary 0/1 values are also accepted). These are treated as previously generated predictions — they are not new results from the live ML model.
              </p>
            </div>
          </div>
        </div>

        {meta ? (
          <Panel
            title="Imported dataset"
            description={`Imported ${formatDateTime(meta.importedAt)}`}
            actions={
              <button
                type="button"
                onClick={remove}
                className="flex h-8 items-center gap-1.5 rounded-md border border-border px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:border-risk-high/50 hover:text-risk-high"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
                Remove
              </button>
            }
          >
            <div className="flex items-center gap-3 rounded-xl border border-border bg-secondary/50 p-3">
              <FileSpreadsheet className="size-8 shrink-0 text-risk-low" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{meta.fileName}</p>
                <p className="text-xs text-muted-foreground">{formatBytes(meta.fileSize)}</p>
              </div>
              <CheckCircle2 className="size-5 text-risk-low" aria-label="Validated" />
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-3">
              {[
                { label: 'Valid records', value: formatInteger(meta.validRows) },
                { label: 'Skipped rows', value: formatInteger(meta.skippedRows) },
                { label: 'Average score', value: formatPercent(upload.average, 2) },
                { label: 'High risk', value: formatInteger(upload.high) },
              ].map((item) => (
                <div key={item.label} className="rounded-lg border border-border bg-secondary/40 p-3">
                  <dt className="text-[10px] tracking-wide text-muted-foreground uppercase">{item.label}</dt>
                  <dd className="mt-1 font-mono text-lg tabular-nums">{item.value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-5 grid items-center gap-5 sm:grid-cols-[180px_1fr]">
              <div className="mx-auto h-44 w-44"><RiskDoughnut stats={upload} centerLabel="Avg. score" /></div>
              <RiskLegend stats={upload} />
            </div>

            {dataset.issues.length > 0 && (
              <ul className="mt-4 flex flex-col gap-1.5 rounded-lg border border-risk-medium/25 bg-risk-medium/[0.06] p-3 text-xs text-foreground/80">
                {dataset.issues.slice(0, 4).map((issue) => (
                  <li key={issue} className="flex gap-2"><AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-risk-medium" aria-hidden="true" />{issue}</li>
                ))}
              </ul>
            )}

            <div className="mt-5 flex flex-wrap gap-2">
              <Link href="/analytics" className="flex h-9 items-center gap-1.5 rounded-lg bg-gradient-to-r from-primary to-[#2f7cf0] px-4 text-sm font-medium text-white hover:brightness-110">
                View analytics <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link href="/monitoring" className="flex h-9 items-center rounded-lg border border-border bg-secondary/70 px-4 text-sm font-medium hover:border-primary/40">
                Open monitoring
              </Link>
            </div>
          </Panel>
        ) : (
          <Panel title="Expected format" description="Matches the IEEE-CIS Kaggle submission layout">
            <div className="overflow-hidden rounded-lg border border-border">
              <table className="w-full text-left font-mono text-xs">
                <thead className="bg-secondary/70 text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-4 py-2 font-medium">TransactionID</th>
                    <th scope="col" className="px-4 py-2 font-medium">isFraud</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {[['3663549', '0.0041'], ['3663550', '0.0127'], ['3663551', '0.8432']].map(([id, score]) => (
                    <tr key={id}>
                      <td className="px-4 py-2">{id}</td>
                      <td className="px-4 py-2">{score}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-[11px] text-muted-foreground">Illustrative format only — no data is shown until you upload a file.</p>
            <ul className="mt-5 flex flex-col gap-2.5 text-sm text-muted-foreground">
              {['Header row with TransactionID and isFraud', 'isFraud values must be between 0 and 1', 'Comma-separated, UTF-8 encoded', 'Processed entirely in your browser'].map((rule) => (
                <li key={rule} className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 shrink-0 text-cyan" aria-hidden="true" />
                  {rule}
                </li>
              ))}
            </ul>
          </Panel>
        )}
      </div>
    </>
  )
}
