import { useState, useRef } from 'react';
import { uploadDocument } from '../api/ragApi';

function DocumentIndexer() {
  const [file, setFile] = useState(null);
  const [database, setDatabase] = useState('postgres');
  const [isUploading, setIsUploading] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    const allowedExtensions = ['pdf', 'txt', 'html', 'csv', 'xlsx', 'xls', 'docx'];
    const fileExt = selectedFile?.name.split('.').pop().toLowerCase();

    if (selectedFile && allowedExtensions.includes(fileExt)) {
      setFile(selectedFile);
      setStatus({ type: '', message: '' });
    } else {
      setFile(null);
      setStatus({ type: 'error', message: 'Please select a supported file type (PDF, TXT, HTML, CSV, Excel, Word).' });
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setIsUploading(true);
    setStatus({ type: 'info', message: 'Processing and indexing document... This may take a minute.' });

    try {
      const response = await uploadDocument(file, database);
      setStatus({ type: 'success', message: response.message });
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Indexing failed.' });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-12rem)] min-h-[520px] flex-col items-center justify-center rounded-3xl border border-slate-800/70 bg-slate-900/70 p-10 text-center shadow-2xl backdrop-blur">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-600 shadow-lg shadow-indigo-500/30">
            <span className="text-2xl text-white">🚀</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-50">Unified Indexer</h2>
          <p className="mt-2 text-sm text-slate-400">Upload documents and choose a database to index.</p>
        </div>

        <form onSubmit={handleUpload} className="mt-8 space-y-6">
          {/* Database Selection */}
          <div className="flex justify-center gap-4">
            <button
              type="button"
              onClick={() => setDatabase('mongo')}
              className={`flex-1 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                database === 'mongo'
                  ? 'border-cyan-500 bg-cyan-500/20 text-cyan-200'
                  : 'border-slate-800 bg-slate-900/50 text-slate-400 hover:bg-slate-800/50'
              }`}
            >
              MongoDB
            </button>
            <button
              type="button"
              onClick={() => setDatabase('postgres')}
              className={`flex-1 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                database === 'postgres'
                  ? 'border-orange-500 bg-orange-500/20 text-orange-200'
                  : 'border-slate-800 bg-slate-900/50 text-slate-400 hover:bg-slate-800/50'
              }`}
            >
              PostgreSQL
            </button>
          </div>

          {/* File Input */}
          <div className="relative">
            <input
              type="file"
              accept=".pdf,.txt,.html,.csv,.xlsx,.xls,.docx"
              onChange={handleFileChange}
              ref={fileInputRef}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-800 bg-slate-900/40 p-10 transition hover:bg-slate-800/40 ${
                file ? 'border-indigo-500/50' : ''
              }`}
            >
              {file ? (
                <div className="flex flex-col items-center">
                  <span className="text-3xl">📄</span>
                  <p className="mt-2 text-sm font-medium text-slate-200">{file.name}</p>
                  <p className="text-xs text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              ) : (
                <>
                  <span className="mb-2 text-3xl">📥</span>
                  <p className="text-sm font-medium text-slate-300">Click to upload document</p>
                  <p className="mt-1 text-xs text-slate-500">Supports PDF, TXT, HTML, CSV, Excel, Word</p>
                </>
              )}
            </label>
          </div>

          {/* Status Message */}
          {status.message && (
            <div
              className={`rounded-xl border p-4 text-sm ${
                status.type === 'error'
                  ? 'border-rose-500/30 bg-rose-500/10 text-rose-200'
                  : status.type === 'success'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                  : 'border-sky-500/30 bg-sky-500/10 text-sky-200'
              }`}
            >
              {status.message}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!file || isUploading}
            className="w-full rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 py-3 text-sm font-bold text-white shadow-xl shadow-indigo-600/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isUploading ? (
              <div className="flex items-center justify-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Indexing...
              </div>
            ) : (
              'Start Indexing'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default DocumentIndexer;
