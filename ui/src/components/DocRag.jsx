import { useMemo, useState } from 'react'

const pipeline = [
  { label: 'Chunking', value: 'Adaptive (300-500 tokens)' },
  { label: 'Embedding', value: 'text-embedding-3-large · 1536d' },
  { label: 'Store', value: 'Qdrant · HNSW' },
  { label: 'Top-k', value: '8' },
]

const seededDocs = [
  { name: 'Product Brief.pdf', status: 'Ready', chunks: 120, size: '1.2 MB' },
  { name: 'API Handbook.md', status: 'Ready', chunks: 76, size: '840 KB' },
  { name: 'Meeting Notes 2026-03-10.txt', status: 'Processing', chunks: 0, size: '210 KB' },
]

const statusStyles = {
  Ready: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200',
  Processing: 'border-amber-400/50 bg-amber-400/10 text-amber-100',
  Failed: 'border-rose-500/50 bg-rose-500/10 text-rose-200',
}

function formatSize(bytes) {
  if (typeof bytes !== 'number') return bytes
  const units = ['B', 'KB', 'MB', 'GB']
  let size = bytes
  let unit = 0
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024
    unit += 1
  }
  return `${size.toFixed(1)} ${units[unit]}`
}

function DocRag() {
  const [staged, setStaged] = useState([])

  const stagedTotal = useMemo(
    () => staged.reduce((acc, file) => acc + file.size, 0),
    [staged]
  )

  return (
    <div className="flex h-[calc(100vh-12rem)] min-h-[520px] flex-col rounded-3xl border border-slate-800/70 bg-slate-900/60 p-6 shadow-2xl backdrop-blur">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-indigo-200/80">RAG Console</p>
          <h2 className="text-xl font-semibold text-slate-50">Document Grounding</h2>
          <p className="mt-1 text-sm text-slate-400">Manage ingest pipeline and check what the chat can see.</p>
        </div>
        <div className="rounded-full bg-indigo-500/15 px-4 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-100">
          Live index
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 text-sm text-slate-200 sm:grid-cols-4">
        {pipeline.map((item) => (
          <div key={item.label} className="rounded-2xl border border-slate-800/70 bg-slate-900/70 px-4 py-3">
            <p className="text-[11px] uppercase tracking-wide text-slate-500">{item.label}</p>
            <p className="mt-1 font-semibold text-slate-100">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-800/70 bg-slate-900/80 p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-100">Indexed sources</h3>
            <span className="text-xs text-slate-500">auto-refreshed</span>
          </div>
          <div className="mt-3 space-y-2">
            {seededDocs.map((doc) => (
              <div
                key={doc.name}
                className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-900/90 px-3 py-3"
              >
                <div>
                  <p className="font-semibold text-slate-100">{doc.name}</p>
                  <p className="text-xs text-slate-500">
                    {doc.chunks ? `${doc.chunks} chunks · ${doc.size}` : doc.size}
                  </p>
                </div>
                <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusStyles[doc.status]}`}>
                  {doc.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800/70 bg-slate-900/80 p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-100">Stage new docs</h3>
            <span className="text-xs text-slate-500">{staged.length === 0 ? 'nothing staged' : 'ready to ingest'}</span>
          </div>

          <label className="mt-3 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-900/80 px-4 py-6 text-center transition hover:border-indigo-500 hover:bg-indigo-500/5">
            <input
              type="file"
              className="hidden"
              multiple
              onChange={(e) => {
                const files = Array.from(e.target.files || [])
                const normalized = files.map((file) => ({
                  name: file.name,
                  size: file.size,
                }))
                setStaged(normalized)
              }}
            />
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-200">⬆️</div>
            <p className="mt-2 text-sm font-semibold text-slate-100">Drop PDFs, Markdown, TXT</p>
            <p className="text-xs text-slate-500">Files stay local until you push to the index.</p>
          </label>

          {staged.length > 0 && (
            <div className="mt-3 space-y-2">
              {staged.map((file) => (
                <div
                  key={file.name}
                  className="flex items-center justify-between rounded-lg border border-indigo-500/30 bg-indigo-500/5 px-3 py-2 text-sm"
                >
                  <div>
                    <p className="font-semibold text-slate-100">{file.name}</p>
                    <p className="text-xs text-slate-400">{formatSize(file.size)}</p>
                  </div>
                  <span className="rounded-full bg-indigo-500/20 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-indigo-100">
                    staged
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-900/90 px-3 py-2 text-xs text-slate-400">
                <span>{staged.length} file(s) staged</span>
                <span>{formatSize(stagedTotal)}</span>
              </div>
            </div>
          )}

          <button
            type="button"
            className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={staged.length === 0}
            onClick={() => setStaged([])}
          >
            Push to index
          </button>
        </div>
      </div>
    </div>
  )
}

export default DocRag
