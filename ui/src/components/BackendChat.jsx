import { useEffect, useMemo, useRef, useState } from "react";
import { askBackendQuestion, getCollections } from "../api/ragApi";

// Format text for better readability
function formatText(text) {
  if (!text) return "";

  const lines = text.split("\n");
  const formattedLines = lines.map((line) => {
    const trimmed = line.trim();

    if (/^[\-\•\*]\s/.test(trimmed)) {
      return `<span class="block ml-4">• ${trimmed.slice(2)}</span>`;
    }

    if (/^\d+\.\s/.test(trimmed)) {
      return `<span class="block ml-4">${trimmed}</span>`;
    }

    let formatted = trimmed.replace(
      /(\d{7})/g,
      '<strong class="text-cyan-300 font-semibold">$1</strong>',
    );

    formatted = formatted.replace(
      /(\+?\d[\d\-\s]{9,})/g,
      '<code class="bg-cyan-500/20 text-cyan-200 px-1 rounded text-xs">$1</code>',
    );

    return trimmed ? `<p class="mb-2">${formatted}</p>` : "";
  });

  return formattedLines.join("");
}

function BackendChat() {
  const [question, setQuestion] = useState("");
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [availableCollections, setAvailableCollections] = useState([]);
  const [selectedCollection, setSelectedCollection] = useState("all");
  const abortRef = useRef(null);
  const scrollRef = useRef(null);

  const canSubmit = useMemo(
    () => question.trim().length > 0 && !isLoading,
    [question, isLoading],
  );

  useEffect(() => {
    async function loadCollections() {
      try {
        const cols = await getCollections();
        setAvailableCollections(cols.mongo || []);
      } catch (err) {
        console.error("Failed to load collections:", err);
      }
    }
    loadCollections();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, isLoading]);

  useEffect(() => {
    return () => abortRef.current?.abort?.();
  }, []);

  async function onSubmit(e) {
    e.preventDefault();
    if (!canSubmit) return;
    setError("");

    abortRef.current?.abort?.();
    const controller = new AbortController();
    abortRef.current = controller;

    const trimmed = question.trim();
    setIsLoading(true);
    setQuestion("");

    const collectionToQuery = selectedCollection === "all" ? null : selectedCollection;

    try {
      const data = await askBackendQuestion(trimmed, collectionToQuery, {
        signal: controller.signal,
      });
      setHistory((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          question: trimmed,
          answer: data.answer,
          sources: data.sources || [],
          createdAt: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      if (err?.name === "AbortError") return;
      setError(err?.message || "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex h-[calc(100vh-12rem)] min-h-[520px] flex-col rounded-3xl border border-slate-800/70 bg-slate-900/70 shadow-2xl backdrop-blur">
      <header className="flex items-center justify-between border-b border-slate-800/70 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-cyan-400 via-cyan-500 to-teal-600 text-lg font-semibold text-white shadow-lg shadow-cyan-500/30">
            B
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-200/80">
              Backend RAG
            </p>
            <h1 className="text-lg font-semibold text-slate-50">
              MongoDB Knowledge Base
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-sm font-medium text-emerald-200">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          Backend Online
        </div>
      </header>

      <main
        className="flex-1 space-y-4 overflow-y-auto px-6 py-5"
        ref={scrollRef}
      >
        {history.length === 0 && !isLoading && (
          <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800/70 bg-slate-900/60 px-6 py-10 text-center text-slate-400">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-cyan-500/10 text-2xl">
              ✉️
            </div>
            <h2 className="text-lg font-semibold text-slate-100">
              Ask anything about your MongoDB knowledge base
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Search by specific collection or across all documents.
            </p>
          </div>
        )}

        {history.map((item) => (
          <div key={item.id} className="flex flex-col gap-3">
            <div className="flex justify-end">
              <div className="max-w-[80%] rounded-2xl bg-cyan-600 px-4 py-3 text-sm text-white shadow-lg shadow-cyan-500/30">
                {item.question}
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-cyan-500/40 bg-cyan-500/15 text-xs font-semibold uppercase tracking-wide text-cyan-100">
                AI
              </div>
              <div className="max-w-[82%] rounded-2xl border border-slate-800/80 bg-slate-900/80 px-4 py-3 text-sm leading-relaxed text-slate-100 shadow-inner shadow-black-50 whitespace-pre-wrap">
                <div
                  dangerouslySetInnerHTML={{ __html: formatText(item.answer) }}
                />
                
                {item.sources && item.sources.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-800/50">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">Sources Found:</p>
                    <div className="flex flex-wrap gap-2">
                       {item.sources.map((src, i) => (
                         <div key={i} className="rounded-lg bg-cyan-500/10 border border-cyan-500/20 p-2 text-[11px] text-cyan-100/70">
                           <p className="line-clamp-2 italic mb-1 font-light">"{src.content}"</p>
                           {src.metadata && (
                             <p className="font-semibold text-cyan-400/80 opacity-60">
                               Source: {src.metadata.source || src.metadata.partner || 'Unknown'}
                             </p>
                           )}
                         </div>
                       ))}
                    </div>
                  </div>
                )}

                <div className="mt-2 text-right text-[11px] uppercase tracking-wide text-slate-500">
                  {new Date(item.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-cyan-500/40 bg-cyan-500/15 text-xs font-semibold uppercase tracking-wide text-cyan-100">
              AI
            </div>
            <div className="flex items-center gap-2 rounded-2xl border border-slate-800/80 bg-slate-900/80 px-4 py-3 text-sm text-slate-300 shadow-inner shadow-black/40">
              <span className="h-2 w-2 animate-bounce rounded-full bg-cyan-400" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-cyan-300 [animation-delay:120ms]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-cyan-200 [animation-delay:240ms]" />
              <span className="text-xs uppercase tracking-wide text-slate-500">
                Thinking
              </span>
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
          <label className="text-sm font-medium text-slate-300">Target Document:</label>
          <select
            value={selectedCollection}
            onChange={(e) => setSelectedCollection(e.target.value)}
            className="flex-1 rounded-xl border border-slate-800/80 bg-slate-900/80 px-3 py-2 text-sm text-slate-100 shadow-inner shadow-black/50 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          >
            <option value="all">All Documents (Unified Search)</option>
            {availableCollections.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
        <form
          className="flex items-end gap-3 rounded-2xl border border-slate-800/80 bg-slate-900/80 px-4 py-3 shadow-inner shadow-black/50"
          onSubmit={onSubmit}
        >
          <textarea
            className="min-h-[56px] w-full resize-none bg-transparent text-slate-50 placeholder:text-slate-500 focus:outline-none"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question to the backend RAG..."
            rows={1}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                onSubmit(e);
              }
            }}
          />
          <button
            type="submit"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-600 px-4 text-sm font-semibold text-white shadow-lg shadow-cyan-500/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!canSubmit}
          >
            <span>Send</span>
          </button>
        </form>
      </footer>
    </div>
  );
}

export default BackendChat;
