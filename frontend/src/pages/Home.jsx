import React from 'react';
import { Globe2, ShieldCheck, Cpu } from 'lucide-react';
import Translator from '../components/Translator';
import HistoryPanel from '../components/HistoryPanel';
import { SUPPORTED_LANGUAGES } from '../data/languages';

export default function Home({
  settings,
  backendStatus,
  history,
  initialDraft,
  onClearInitialDraft,
  onRefreshHistory,
  onSelectEntry,
  onToggleFavorite,
  onClearHistory,
  onNavigate,
}) {
  return (
    <div className="space-y-6">
      {/* Compact Studio Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 dark:border-indigo-800/70 bg-indigo-50/80 dark:bg-indigo-950/50 px-3 py-1 text-xs font-medium text-indigo-700 dark:text-indigo-300 mb-2">
            <Cpu className="h-3.5 w-3.5" />
            Transformer-Based Neural Machine Translation
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Multilingual Text Translation & Language Assistant
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            Contextual sentence-level translation powered by Hugging Face MarianMT &amp; PyTorch,
            with automatic source detection, speech playback, and translation history.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${
              backendStatus?.online
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300'
                : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-300'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                backendStatus?.online ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            {backendStatus?.online
              ? 'Flask MarianMT API Connected'
              : 'Browser Fallback Active'}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            <Globe2 className="h-3.5 w-3.5 text-indigo-500" />
            {SUPPORTED_LANGUAGES.length} Languages
          </span>
        </div>
      </div>

      {/* Main Translator Workspace */}
      <Translator
        settings={settings}
        onTranslated={onRefreshHistory}
        initialDraft={initialDraft}
        onClearInitialDraft={onClearInitialDraft}
      />

      {/* Recent History Drawer */}
      <HistoryPanel
        items={history}
        onSelectEntry={onSelectEntry}
        onToggleFavorite={onToggleFavorite}
        onClearHistory={onClearHistory}
        onViewAll={() => onNavigate('history')}
      />

      {/* Disclaimer Footer */}
      <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/50 px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
        <ShieldCheck className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
        <p>
          <strong>Disclaimer:</strong> Machine translation may produce inaccurate or contextually
          inappropriate results. Verify important translations, especially for legal, medical,
          financial, or other high-stakes content.
        </p>
      </div>
    </div>
  );
}
