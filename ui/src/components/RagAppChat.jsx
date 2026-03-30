import { useEffect, useMemo, useRef, useState } from 'react'
import { askRagAppQuestion, getCollections } from '../api/ragApi'

function formatText(text) {
  if (!text) return ''
  
  const lines = text.split('\n')
  const formattedLines = lines.map(line => {
    const trimmed = line.trim()
    
    if (/^[A-Z][A-Z\s]+:/.test(trimmed)) {
      return `<h3 class="text-orange-300 font-semibold mt-4 mb-2">${trimmed}</h3>`
    }
    
    if (/^[-•*]\s/.test(trimmed)) {
      return `<span class="block ml-4 text-slate-300">• ${trimmed.slice(2)}</span>`
    }
    
    if (/^\d+\.\s/.test(trimmed)) {
      return `<span class="block ml-4 text-slate-300">${trimmed}</span>`
    }
    
    let formatted = trimmed.replace(/\[Source:[^\]]+\]/g, 
      '<span class="text-orange-400 text-xs bg-orange-500/20 px-1 rounded">$&</span>')
    
    formatted = formatted.replace(/Page:\s*\d+/g, 
      '<span class="text-orange-300 text-xs">$&</span>')
    
    return trimmed ? `<p class="mb-2 text-slate-200">${formatted}</p>` : ''
  })
  
  return formattedLines.join('')
}

function RagAppChat() {
  const [query, setQuery] = useState('')
  const [availableDocs, setAvailableDocs] = useState([]);
  const [selectedDoc, setSelectedDoc] = useState('')
  const [history, setHistory] = useState([])
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const abortRef = useRef(null)
  const scrollRef = useRef(null)

  const canSubmit = useMemo(() => query.trim().length > 0 && !isLoading && selectedDoc, [query, isLoading, selectedDoc])

  useEffect(() => {
    async function loadCollections() {
      try {
        const cols = await getCollections();
        const pgCols = cols.postgres || [];
        setAvailableDocs(pgCols);
        if (pgCols.length > 0) setSelectedDoc(pgCols[0]);
      } catch (err) {
        console.error("Failed to load collections:", err);
      }
    }
    loadCollections();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [history, isLoading])

  useEffect(() => {
    return () => abortRef.current?.abort?.()
  }, [])

  async function onSubmit(e) {
    e.preventDefault()
    if (!canSubmit) return
    setError('')

    abortRef.current?.abort?.()
    const controller = new AbortController()
    abortRef.current = controller

    const trimmed = query.trim()
    setIsLoading(true)
    setQuery('')

    try {
      const data = await askRagAppQuestion(trimmed, selectedDoc, { signal: controller.signal })
      setHistory((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          question: trimmed,
          answer: data.answer,
          sources: data.sources || [],
          document: selectedDoc,
          createdAt: new Date().toISOString(),
        },
      ])
    } catch (err) {
      if (err?.name === 'AbortError') return
      setError(err?.message || 'Something went wrong.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex h-[calc(100vh-12rem)] min-h-[520px] flex-col rounded-3xl border border-slate-800/70 bg-slate-900/70 shadow-2xl backdrop-blur">
      <header className="flex items-center justify-between border-b border-slate-800/70 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-amber-400 via-orange-500 to-red-600 text-lg font-semibold text-white shadow-lg shadow-orange-500/30">
            R
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-orange-200/80">RAG App</p>
            <h1 className="text-lg font-semibold text-slate-50">PostgreSQL Knowledge Base</h1>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-sm font-medium text-emerald-200">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          RAG App Online
        </div>
      </header>

      <main className="flex-1 space-y-4 overflow-y-auto px-6 py-5" ref={scrollRef}>
        {availableDocs.length === 0 && !isLoading && (
            <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800/70 bg-slate-900/60 px-6 py-10 text-center text-slate-400">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-orange-500/10 text-2xl">⚠️</div>
                <h2 className="text-lg font-semibold text-slate-100">No documents found in PostgreSQL</h2>
                <p className="mt-2 text-sm text-slate-400">Go to the Indexer to upload and index your first PDF.</p>
            </div>
        )}

        {history.length === 0 && availableDocs.length > 0 && !isLoading && (
          <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800/70 bg-slate-900/60 px-6 py-10 text-center text-slate-400">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-orange-500/10 text-2xl">📚</div>
            <h2 className="text-lg font-semibold text-slate-100">Ask anything about your selected document</h2>
            <p className="mt-2 text-sm text-slate-400">Select a document below and ask questions.</p>
          </div>
        )}

        {history.map((item) => (
          <div key={item.id} className="flex flex-col gap-3">
            <div className="flex justify-end">
              <div className="max-w-[80%] rounded-2xl bg-orange-600 px-4 py-3 text-sm text-white shadow-lg shadow-orange-500/30">
                {item.question}
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-orange-500/40 bg-orange-500/15 text-xs font-semibold uppercase tracking-wide text-orange-100">
                AI
              </div>
              <div className="max-w-[82%] rounded-2xl border border-slate-800/80 bg-slate-900/80 px-4 py-3 text-sm leading-relaxed text-slate-100 shadow-inner shadow-black-50 whitespace-pre-wrap">
                <div dangerouslySetInnerHTML={{ __html: formatText(item.answer) }} />
                
                {item.sources && item.sources.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-slate-800/50">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">Sources Referenced:</p>
                    <div className="space-y-2">
                       {item.sources.map((src, i) => (
                         <div key={i} className="rounded-lg bg-orange-500/10 border border-orange-500/20 p-2 text-[11px] text-orange-100/70">
                           <p className="text-slate-300 italic mb-1 font-light">"{src.content}..."</p>
                           {src.metadata && (
                             <div className="flex justify-between items-center mt-1">
                               <p className="font-semibold text-orange-400/80">
                                 {src.metadata.source || item.document}
                               </p>
                               {src.metadata.page !== undefined && (
                                 <p className="bg-orange-500/30 px-1.5 rounded text-orange-200">
                                   Page {src.metadata.page + 1}
                                 </p>
                               )}
                             </div>
                           )}
                         </div>
                       ))}
                    </div>
                  </div>
                )}

                <div className="mt-2 text-right text-[11px] uppercase tracking-wide text-slate-500">
                  {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-orange-500/40 bg-orange-500/15 text-xs font-semibold uppercase tracking-wide text-orange-100">
              AI
            </div>
            <div className="flex items-center gap-2 rounded-2xl border border-slate-800/80 bg-slate-900/80 px-4 py-3 text-sm text-slate-300 shadow-inner shadow-black/40">
              <span className="h-2 w-2 animate-bounce rounded-full bg-orange-400" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-orange-300 [animation-delay:120ms]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-orange-200 [animation-delay:240ms]" />
              <span className="text-xs uppercase tracking-wide text-slate-500">Thinking</span>
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}
      </main>

      <footer className="space-y-3 border-t border-slate-800/70 px-6 py-4">
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-slate-300">Document:</label>
          <select
            value={selectedDoc}
            onChange={(e) => setSelectedDoc(e.target.value)}
            className="flex-1 rounded-xl border border-slate-800/80 bg-slate-900/80 px-3 py-2 text-sm text-slate-100 shadow-inner shadow-black/50 focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            {availableDocs.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
        <form className="flex items-end gap-3 rounded-2xl border border-slate-800/80 bg-slate-900/80 px-4 py-3 shadow-inner shadow-black/50" onSubmit={onSubmit}>
          <textarea
            className="min-h-[56px] w-full resize-none bg-transparent text-slate-50 placeholder:text-slate-500 focus:outline-none"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask a question about the selected document..."
            rows={1}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                onSubmit(e)
              }
            }}
          />
          <button
            type="submit"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-red-600 px-4 text-sm font-semibold text-white shadow-lg shadow-orange-500/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!canSubmit}
          >
            <span>Send</span>
          </button>
        </form>
      </footer>
    </div>
  )
}

export default RagAppChat