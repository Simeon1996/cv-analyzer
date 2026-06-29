'use client';

import { useState } from 'react';
import ThemeToggle from '@/components/ThemeToggle';
import UploadZone from '@/components/UploadZone';
import AnalysisResults from '@/components/AnalysisResults';
import { CVAnalysis } from '@/lib/types';

type State = 'idle' | 'loading' | 'done' | 'error';

export default function Home() {
  const [state, setState] = useState<State>('idle');
  const [results, setResults] = useState<CVAnalysis | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const handleAnalyze = async (file: File) => {
    setState('loading');
    setErrorMsg('');

    try {
      const body = new FormData();
      body.append('file', file);

      const res = await fetch('/api/analyze', { method: 'POST', body });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Analysis failed');

      setResults(data as CVAnalysis);
      setState('done');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong');
      setState('error');
    }
  };

  const handleReset = () => {
    setState('idle');
    setResults(null);
    setErrorMsg('');
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-10 flex items-center justify-between px-5 h-14 border-b border-zinc-100 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-zinc-900 dark:bg-zinc-100 flex items-center justify-center">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-white dark:text-zinc-900">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
          </div>
          <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">CV Analyzer</span>
        </div>
        <ThemeToggle />
      </header>

      {/* Main */}
      <main className={`flex-1 flex flex-col items-center px-4 py-12 ${state === 'done' ? 'justify-start' : 'justify-center'}`}>
        {state === 'idle' && (
          <div className="w-full flex -translate-y-8 flex-col items-center gap-8 animate-fade-in sm:-translate-y-10" style={{ animationFillMode: 'forwards' }}>
            <div className="text-center max-w-sm">
              <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
                Analyze your CV
              </h1>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Get instant, detailed feedback on your CV against industry-leading standards.
              </p>
            </div>
            <UploadZone onAnalyze={handleAnalyze} loading={false} />
          </div>
        )}

        {state === 'loading' && (
          <div className="flex flex-col items-center gap-6 text-center animate-fade-in" style={{ animationFillMode: 'forwards' }}>
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 rounded-full border-2 border-zinc-100 dark:border-zinc-800" />
              <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-zinc-700 dark:border-t-zinc-300 animate-spin-slow" />
              <div className="absolute inset-0 flex items-center justify-center">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-400 animate-pulse-soft">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                </svg>
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Analyzing your CV</p>
              <p className="text-xs text-zinc-400 mt-1">This takes about 15–30 seconds…</p>
            </div>
          </div>
        )}

        {state === 'error' && (
          <div className="flex flex-col items-center gap-6 text-center max-w-sm animate-fade-in" style={{ animationFillMode: 'forwards' }}>
            <div className="w-12 h-12 rounded-full bg-red-50 dark:bg-red-950/30 flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-1">Analysis failed</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{errorMsg}</p>
            </div>
            <button
              onClick={handleReset}
              className="text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 underline underline-offset-2 transition-colors"
            >
              Try again
            </button>
          </div>
        )}

        {state === 'done' && results && (
          <AnalysisResults results={results} onReset={handleReset} />
        )}
      </main>
    </div>
  );
}
