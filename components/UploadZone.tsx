'use client';

import { useRef, useState, DragEvent, ChangeEvent } from 'react';

interface UploadZoneProps {
  onAnalyze: (file: File) => void;
  loading: boolean;
}

const MAX_SIZE_MB = 15;
const ACCEPTED = ['application/pdf', 'text/plain'];

export default function UploadZone({ onAnalyze, loading }: UploadZoneProps) {
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const validate = (f: File): string | null => {
    const ext = f.name.toLowerCase();
    const valid = ACCEPTED.includes(f.type) || ext.endsWith('.pdf') || ext.endsWith('.txt');
    if (!valid) return 'Only PDF and TXT files are supported.';
    if (f.size > MAX_SIZE_MB * 1024 * 1024) return `File exceeds ${MAX_SIZE_MB}MB limit.`;
    return null;
  };

  const select = (f: File) => {
    const err = validate(f);
    if (err) { setError(err); setFile(null); return; }
    setError(null);
    setFile(f);
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) select(f);
  };

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) select(f);
  };

  const formatSize = (bytes: number) => {
    const mb = bytes / 1024 / 1024;
    return mb >= 1 ? `${mb.toFixed(1)} MB` : `${(bytes / 1024).toFixed(0)} KB`;
  };

  return (
    <div className="w-full max-w-md mx-auto flex flex-col gap-5">
      <div
        onClick={() => !loading && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`
          relative flex flex-col items-center justify-center gap-3 p-10 rounded-2xl
          border-2 border-dashed cursor-pointer select-none transition-all duration-200
          ${dragging
            ? 'border-zinc-400 dark:border-zinc-500 bg-zinc-50 dark:bg-zinc-900'
            : file
              ? 'border-emerald-400 dark:border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/20'
              : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-50/50 dark:hover:bg-zinc-900/50'
          }
          ${loading ? 'pointer-events-none opacity-60' : ''}
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.txt"
          onChange={onChange}
          className="hidden"
        />

        {file ? (
          <>
            <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-600 dark:text-emerald-400">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200 truncate max-w-[240px]">{file.name}</p>
              <p className="text-xs text-zinc-400 mt-0.5">{formatSize(file.size)}</p>
            </div>
            <p className="text-xs text-zinc-400">Click to change file</p>
          </>
        ) : (
          <>
            <div className={`w-12 h-12 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center transition-transform duration-200 ${dragging ? 'scale-110' : ''}`}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-400">
                <polyline points="16 16 12 12 8 16" />
                <line x1="12" y1="12" x2="12" y2="21" />
                <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
              </svg>
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Drop your CV here
              </p>
              <p className="text-xs text-zinc-400 mt-1">PDF or TXT · up to {MAX_SIZE_MB}MB</p>
            </div>
          </>
        )}
      </div>

      {error && (
        <p className="text-xs text-red-500 text-center">{error}</p>
      )}

      <button
        onClick={() => file && onAnalyze(file)}
        disabled={!file || loading}
        className={`
          w-full py-3 rounded-xl text-sm font-semibold transition-all duration-200
          ${file && !loading
            ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-zinc-700 dark:hover:bg-zinc-300 active:scale-[0.98]'
            : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-600 cursor-not-allowed'
          }
        `}
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin-slow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M21 12a9 9 0 1 1-6.219-8.56" strokeLinecap="round"/>
            </svg>
            Analyzing CV…
          </span>
        ) : 'Analyze CV'}
      </button>
    </div>
  );
}
