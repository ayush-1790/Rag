import { Routes, Route, Link } from 'react-router-dom'
import BackendChat from './components/BackendChat'
import RagAppChat from './components/RagAppChat'
import DocumentIndexer from './components/DocumentIndexer'

function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-indigo-200/80">RAG Studio</p>
            <h1 className="text-2xl font-semibold text-slate-50">Multi-Backend RAG Interface</h1>
            <p className="text-sm text-slate-400">Unified interface for MongoDB and PostgreSQL RAG.</p>
          </div>
          <div className="flex gap-2">
            <Link
              to="/indexer"
              className="rounded-2xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2 text-sm font-semibold text-indigo-100 hover:bg-indigo-500/20 transition"
            >
              Indexer
            </Link>
            <Link
              to="/backend"
              className="rounded-2xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-sm font-semibold text-cyan-100 hover:bg-cyan-500/20 transition"
            >
              MongoDB
            </Link>
            <Link
              to="/rag-app"
              className="rounded-2xl border border-orange-500/30 bg-orange-500/10 px-4 py-2 text-sm font-semibold text-orange-100 hover:bg-orange-500/20 transition"
            >
              PostgreSQL
            </Link>
          </div>
        </div>

        <div className="mt-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/indexer" element={<DocumentIndexer />} />
            <Route path="/backend" element={<BackendChat />} />
            <Route path="/rag-app" element={<RagAppChat />} />
          </Routes>
        </div>
      </div>
    </div>
  )
}

function Home() {
  return (
    <div className="flex h-[calc(100vh-12rem)] min-h-[520px] flex-col items-center justify-center rounded-3xl border border-slate-800/70 bg-slate-900/70 p-10 text-center shadow-2xl backdrop-blur">
      <div className="mb-6 flex gap-4">
        <div className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-indigo-400 to-purple-600 text-2xl font-semibold text-white shadow-lg shadow-indigo-500/30">
          I
        </div>
        <div className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-cyan-400 via-cyan-500 to-teal-600 text-2xl font-semibold text-white shadow-lg shadow-cyan-500/30">
          B
        </div>
        <div className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-amber-400 via-orange-500 to-red-600 text-2xl font-semibold text-white shadow-lg shadow-orange-500/30">
          R
        </div>
      </div>
      <h2 className="text-2xl font-semibold text-slate-100">Welcome to RAG Studio</h2>
      <p className="mt-3 max-w-md text-slate-400">
        Choose a module to start. Upload and index new documents in the <strong>Indexer</strong>, 
        or chat with existing knowledge bases using <strong>MongoDB</strong> or <strong>PostgreSQL</strong> logic.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link
          to="/indexer"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:brightness-110"
        >
          <span>Open Indexer</span>
        </Link>
        <Link
          to="/backend"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-500/30 transition hover:brightness-110"
        >
          <span>MongoDB Chat</span>
        </Link>
        <Link
          to="/rag-app"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-red-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-500/30 transition hover:brightness-110"
        >
          <span>PostgreSQL Chat</span>
        </Link>
      </div>
    </div>
  )
}

export default App
