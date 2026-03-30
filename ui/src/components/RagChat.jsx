import { useEffect, useMemo, useRef, useState } from 'react'
import { askQuestion } from '../api/ragApi'

function RagChat() {
  const [question, setQuestion] = useState('')
  const [history, setHistory] = useState([])
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const abortRef = useRef(null)
  const scrollRef = useRef(null)

  const canSubmit = useMemo(() => question.trim().length > 0 && !isLoading, [question, isLoading])

  // Auto-scroll to bottom when history changes or loading starts
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [history, isLoading])

  useEffect(() => {
    return () => abortRef.current?.abort?.()
  }, [])

  function pushToHistory(q, a) {
    setHistory((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        question: q,
        answer: a,
        createdAt: new Date().toISOString(),
      },
    ])
  }

  async function onSubmit(e) {
    e.preventDefault()
    if (!canSubmit) return
    setError('')

    abortRef.current?.abort?.()
    const controller = new AbortController()
    abortRef.current = controller

    const trimmed = question.trim()
    setIsLoading(true)
    setQuestion('') // Clear early for better UX

    try {
      const a = await askQuestion(trimmed, { signal: controller.signal })
      pushToHistory(trimmed, a)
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
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-indigo-400 via-indigo-500 to-purple-600 text-lg font-semibold text-white shadow-lg shadow-indigo-500/30">
            R
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-indigo-200/80">RAG Chat</p>
            <h1 className="text-lg font-semibold text-slate-50">Knowledge Workspace</h1>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-sm font-medium text-emerald-200">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          Engine Online
        </div>
      </header>

      <main className="flex-1 space-y-4 overflow-y-auto px-6 py-5" ref={scrollRef}>
        {history.length === 0 && !isLoading && (
          <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800/70 bg-slate-900/60 px-6 py-10 text-center text-slate-400">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-500/10 text-2xl">✉️</div>
            <h2 className="text-lg font-semibold text-slate-100">Ask anything about your knowledge base</h2>
            <p className="mt-2 text-sm text-slate-400">The assistant will ground answers on your indexed documents.</p>
          </div>
        )}

        {history.map((item) => (
          <div key={item.id} className="flex flex-col gap-3">
            <div className="flex justify-end">
              <div className="max-w-[80%] rounded-2xl bg-indigo-600 px-4 py-3 text-sm text-white shadow-lg shadow-indigo-500/30">
                {item.question}
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-indigo-500/40 bg-indigo-500/15 text-xs font-semibold uppercase tracking-wide text-indigo-100">
                AI
              </div>
              <div className="max-w-[82%] rounded-2xl border border-slate-800/80 bg-slate-900/80 px-4 py-3 text-sm leading-relaxed text-slate-100 shadow-inner shadow-black/50">
                {item.answer}
                <div className="mt-2 text-right text-[11px] uppercase tracking-wide text-slate-500">
                  {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-indigo-500/40 bg-indigo-500/15 text-xs font-semibold uppercase tracking-wide text-indigo-100">
              AI
            </div>
            <div className="flex items-center gap-2 rounded-2xl border border-slate-800/80 bg-slate-900/80 px-4 py-3 text-sm text-slate-300 shadow-inner shadow-black/40">
              <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-400" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-300 [animation-delay:120ms]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-200 [animation-delay:240ms]" />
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

      <footer className="space-y-2 border-t border-slate-800/70 px-6 py-4">
        <form className="flex items-end gap-3 rounded-2xl border border-slate-800/80 bg-slate-900/80 px-4 py-3 shadow-inner shadow-black/50" onSubmit={onSubmit}>
          <textarea
            className="min-h-[56px] w-full resize-none bg-transparent text-slate-50 placeholder:text-slate-500 focus:outline-none"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question grounded in your docs..."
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
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-4 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!canSubmit}
          >
            <span>Send</span>
          </button>
        </form>
        <p className="text-right text-xs text-slate-500">Enter to send · Shift+Enter for new line</p>
      </footer>
    </div>
  )
}

export default RagChat
