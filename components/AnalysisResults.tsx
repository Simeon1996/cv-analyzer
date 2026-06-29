'use client';

import { useEffect, useState } from 'react';
import { CVAnalysis, ComponentAnalysis, COMPONENT_LABELS, getScoreColor, getStatusColor } from '@/lib/types';
import ScoreRing from './ScoreRing';

interface Props {
  results: CVAnalysis;
  onReset: () => void;
}

function ProgressBar({ score, delay }: { score: number; delay: number }) {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setWidth(score), delay + 200);
    return () => clearTimeout(t);
  }, [score, delay]);

  const { stroke } = getScoreColor(score);

  return (
    <div className="h-1 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-1000 ease-out"
        style={{ width: `${width}%`, backgroundColor: stroke }}
      />
    </div>
  );
}

function ComponentCard({
  name,
  data,
  index,
}: {
  name: string;
  data: ComponentAnalysis;
  index: number;
}) {
  const { text } = getScoreColor(data.score);
  const statusClass = getStatusColor(data.status);
  const delay = index * 80;

  return (
    <div
      className="animate-fade-in opacity-0 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-xl p-5 flex flex-col gap-3 hover:border-zinc-200 dark:hover:border-zinc-700 transition-colors duration-200"
      style={{ animationDelay: `${600 + delay}ms`, animationFillMode: 'forwards' }}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">{name}</span>
        <div className="flex items-center gap-2">
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${statusClass}`}>
            {data.status}
          </span>
          <span className={`text-sm font-bold tabular-nums ${text}`}>{data.score}</span>
        </div>
      </div>
      <ProgressBar score={data.score} delay={600 + delay} />
      <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">{data.feedback}</p>
    </div>
  );
}

export default function AnalysisResults({ results, onReset }: Props) {
  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-8 pb-16">

      {/* Score hero */}
      <div
        className="animate-fade-in opacity-0 flex flex-col sm:flex-row items-center gap-6 sm:gap-10 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-2xl p-8"
        style={{ animationDelay: '0ms', animationFillMode: 'forwards' }}
      >
        <ScoreRing score={results.score} />
        <div className="text-center sm:text-left">
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400 mb-1">Overall Assessment</p>
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
            Your CV has been analyzed
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-xs">
            Based on industry-standard criteria including formatting, content quality, and ATS compatibility.
          </p>
        </div>
      </div>

      {/* Strengths & Improvements */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Strengths */}
        <div
          className="animate-fade-in opacity-0 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-2xl p-6"
          style={{ animationDelay: '150ms', animationFillMode: 'forwards' }}
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center flex-shrink-0">
              <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-600 dark:text-emerald-400">
                <polyline points="2 6 5 9 10 3" />
              </svg>
            </div>
            <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Strengths</h3>
          </div>
          <ul className="flex flex-col gap-2.5">
            {results.strengths.map((s, i) => (
              <li
                key={i}
                className="animate-fade-in opacity-0 flex items-start gap-2.5 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed"
                style={{ animationDelay: `${200 + i * 60}ms`, animationFillMode: 'forwards' }}
              >
                <span className="w-1 h-1 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0" />
                {s}
              </li>
            ))}
          </ul>
        </div>

        {/* Improvements */}
        <div
          className="animate-fade-in opacity-0 bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-2xl p-6"
          style={{ animationDelay: '200ms', animationFillMode: 'forwards' }}
        >
          <div className="flex items-center gap-2 mb-4">
            <div className="w-5 h-5 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center flex-shrink-0">
              <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-amber-600 dark:text-amber-400">
                <line x1="6" y1="2" x2="6" y2="7" />
                <line x1="6" y1="9.5" x2="6" y2="10" />
              </svg>
            </div>
            <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Areas to Improve</h3>
          </div>
          <ul className="flex flex-col gap-2.5">
            {results.improvements.map((s, i) => (
              <li
                key={i}
                className="animate-fade-in opacity-0 flex items-start gap-2.5 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed"
                style={{ animationDelay: `${250 + i * 60}ms`, animationFillMode: 'forwards' }}
              >
                <span className="w-1 h-1 rounded-full bg-amber-400 mt-1.5 flex-shrink-0" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Component breakdown */}
      <div>
        <h3
          className="animate-fade-in opacity-0 text-xs font-semibold uppercase tracking-widest text-zinc-400 mb-4"
          style={{ animationDelay: '550ms', animationFillMode: 'forwards' }}
        >
          Component Analysis
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(Object.entries(results.components) as [keyof CVAnalysis['components'], ComponentAnalysis][]).map(
            ([key, data], i) => (
              <ComponentCard
                key={key}
                name={COMPONENT_LABELS[key]}
                data={data}
                index={i}
              />
            )
          )}
        </div>
      </div>

      {/* Reset */}
      <div
        className="animate-fade-in opacity-0 flex justify-center"
        style={{ animationDelay: '1200ms', animationFillMode: 'forwards' }}
      >
        <button
          onClick={onReset}
          className="flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors duration-200 py-2 px-4 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Analyze another CV
        </button>
      </div>
    </div>
  );
}
