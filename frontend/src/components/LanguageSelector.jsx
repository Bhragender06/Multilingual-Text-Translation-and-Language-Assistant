import React from 'react';
import { ArrowLeftRight, Sparkles } from 'lucide-react';
import { SUPPORTED_LANGUAGES, getLanguageMeta } from '../data/languages';

export default function LanguageSelector({
  sourceLanguage,
  targetLanguage,
  detectedInfo,
  onSourceChange,
  onTargetChange,
  onSwap,
}) {
  const canSwap = sourceLanguage !== 'auto' && sourceLanguage !== targetLanguage;
  const detectedMeta = detectedInfo?.language ? getLanguageMeta(detectedInfo.language) : null;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200/80 dark:border-slate-800 px-4 py-3 bg-slate-50/70 dark:bg-slate-900/60 rounded-t-2xl">
      {/* Source Language */}
      <div className="flex-1 flex flex-wrap items-center gap-2">
        <label
          htmlFor="source-lang-select"
          className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
        >
          From
        </label>
        <select
          id="source-lang-select"
          value={sourceLanguage}
          onChange={(e) => onSourceChange(e.target.value)}
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-medium text-slate-800 dark:text-slate-100 shadow-xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        >
          <option value="auto">Auto-detect language</option>
          {SUPPORTED_LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.name} ({lang.nativeName})
            </option>
          ))}
        </select>

        {sourceLanguage === 'auto' && detectedMeta && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/70 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            <Sparkles className="h-3 w-3" />
            Detected: {detectedMeta.name}
            {typeof detectedInfo.confidence === 'number' && detectedInfo.confidence > 0 && (
              <span className="opacity-75">({Math.round(detectedInfo.confidence * 100)}%)</span>
            )}
          </span>
        )}
      </div>

      {/* Swap Button */}
      <div className="flex items-center justify-center">
        <button
          type="button"
          onClick={onSwap}
          disabled={!canSwap}
          title={
            sourceLanguage === 'auto'
              ? 'Select an explicit source language to enable swap'
              : 'Swap source and target languages'
          }
          aria-label="Swap languages"
          className={`inline-flex items-center justify-center rounded-xl border p-2 transition-all ${
            canSwap
              ? 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:shadow-xs active:scale-95 cursor-pointer'
              : 'border-slate-200/60 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/40 text-slate-400 dark:text-slate-600 cursor-not-allowed'
          }`}
        >
          <ArrowLeftRight className="h-4 w-4" />
        </button>
      </div>

      {/* Target Language */}
      <div className="flex-1 flex items-center justify-start sm:justify-end gap-2">
        <label
          htmlFor="target-lang-select"
          className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
        >
          To
        </label>
        <select
          id="target-lang-select"
          value={targetLanguage}
          onChange={(e) => onTargetChange(e.target.value)}
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-medium text-slate-800 dark:text-slate-100 shadow-xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        >
          {SUPPORTED_LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.name} ({lang.nativeName})
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
