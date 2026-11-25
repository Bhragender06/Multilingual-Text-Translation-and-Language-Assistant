import React, { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Database,
  Layers,
  RefreshCw,
  Server,
  Sliders,
  XCircle,
} from 'lucide-react';
import {
  API_ENDPOINTS,
  EVALUATION_METRICS,
  SUPPORTED_LANGUAGES,
  TECH_STACK,
} from '../data/languages';
import { checkBackendHealth } from '../services/api';

export default function Settings({
  settings,
  onUpdateSettings,
  backendStatus,
  onBackendStatusChange,
}) {
  const [testing, setTesting] = useState(false);

  const handleTestConnection = async () => {
    setTesting(true);
    const status = await checkBackendHealth(settings.backendUrl);
    onBackendStatusChange(status);
    setTesting(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-50">
          Settings &amp; System Architecture
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Configure the Flask MarianMT backend connection, translation behavior, speech synthesis, and inspect the NLP system blueprint.
        </p>
      </div>

      {/* Engine & Interface Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-5">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Server className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              Backend &amp; Translation Engine
            </h2>
          </div>

          <div>
            <label
              htmlFor="backend-url"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
            >
              Flask API Base URL
            </label>
            <div className="flex gap-2">
              <input
                id="backend-url"
                type="url"
                value={settings.backendUrl}
                onChange={(e) => onUpdateSettings({ backendUrl: e.target.value })}
                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-mono text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={testing}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${testing ? 'animate-spin' : ''}`} />
                Test
              </button>
            </div>

            <div className="mt-2.5 flex items-center gap-2 text-xs">
              {backendStatus?.online ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                  <CheckCircle2 className="h-4 w-4" />
                  Connected to {backendStatus.engine || 'Flask MarianMT'} ({backendStatus.database || 'SQLite'})
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400 font-medium">
                  <XCircle className="h-4 w-4" />
                  Flask backend offline — using Browser NMT Fallback &amp; localStorage
                </span>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="engine-mode"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
            >
              Execution Mode
            </label>
            <select
              id="engine-mode"
              value={settings.engineMode}
              onChange={(e) => onUpdateSettings({ engineMode: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-800 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
            >
              <option value="auto">Auto (Prefer Flask MarianMT, fallback to Browser NMT)</option>
              <option value="flask">Flask Backend Only (Requires backend/app.py)</option>
              <option value="browser">Browser NMT Fallback Only</option>
            </select>
          </div>
        </div>

        {/* Preferences */}
        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-5">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Sliders className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              Studio &amp; Speech Preferences
            </h2>
          </div>

          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Auto-translate while typing
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Automatically trigger translation 650ms after you stop typing.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.autoTranslate}
              onChange={(e) => onUpdateSettings({ autoTranslate: e.target.checked })}
              className="h-4 w-4 accent-indigo-600 rounded"
            />
          </label>

          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Save translations to history
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Persist translations in SQLite (Flask) or local browser storage.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.saveHistory}
              onChange={(e) => onUpdateSettings({ saveHistory: e.target.checked })}
              className="h-4 w-4 accent-indigo-600 rounded"
            />
          </label>

          <div>
            <div className="flex items-center justify-between text-sm mb-1">
              <span className="font-medium text-slate-900 dark:text-slate-100">
                Text-to-Speech Playback Rate
              </span>
              <span className="font-mono text-xs text-indigo-600 dark:text-indigo-400">
                {settings.speechRate.toFixed(2)}x
              </span>
            </div>
            <input
              type="range"
              min="0.6"
              max="1.5"
              step="0.05"
              value={settings.speechRate}
              onChange={(e) =>
                onUpdateSettings({ speechRate: parseFloat(e.target.value) })
              }
              className="w-full accent-indigo-600"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Interface Theme
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Switch between warm light studio and dark mode.
              </p>
            </div>
            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
              {['light', 'dark'].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onUpdateSettings({ theme: mode })}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize cursor-pointer ${
                    settings.theme === mode
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Architecture & API Reference */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Layers className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              Technology Stack &amp; Pipeline
            </h2>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {TECH_STACK.map((row) => (
              <div key={row.layer} className="py-2.5 flex items-center justify-between gap-4 text-sm">
                <span className="font-medium text-slate-600 dark:text-slate-400">{row.layer}</span>
                <span className="font-mono text-xs text-slate-900 dark:text-slate-100 text-right">
                  {row.tech}
                </span>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-3.5 text-xs font-mono text-slate-700 dark:text-slate-300 leading-relaxed overflow-x-auto">
            {`React Frontend ──▶ Flask API (/api/translate)
                      ├──▶ Language Detection Service
                      ├──▶ MarianMT / PyTorch Tokenizer & Model
                      └──▶ SQLite (translation_history, favorites)`}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Database className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              REST API Endpoints
            </h2>
          </div>

          <div className="space-y-2.5">
            {API_ENDPOINTS.map((ep) => (
              <div
                key={`${ep.method}-${ep.path}`}
                className="flex items-start gap-2.5 text-xs border-b border-slate-100 dark:border-slate-800 pb-2.5 last:border-none last:pb-0"
              >
                <span
                  className={`rounded px-1.5 py-0.5 font-mono font-semibold shrink-0 ${
                    ep.method === 'POST'
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                      : ep.method === 'DELETE'
                        ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
                        : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                  }`}
                >
                  {ep.method}
                </span>
                <div>
                  <p className="font-mono font-medium text-slate-900 dark:text-slate-100">
                    {ep.path}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">{ep.purpose}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Supported Languages & Evaluation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100 mb-3">
            Supported Languages ({SUPPORTED_LANGUAGES.length})
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {SUPPORTED_LANGUAGES.map((lang) => (
              <div
                key={lang.code}
                className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 px-3 py-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {lang.name}
                  </span>
                  <span className="font-mono text-[11px] text-indigo-600 dark:text-indigo-400">
                    {lang.code}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {lang.nativeName}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-3">
            <Activity className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
              Academic Evaluation Benchmarks &amp; Metrics
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
            Benchmarked against OPUS, Tatoeba, and FLORES-200 parallel corpora.
          </p>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {EVALUATION_METRICS.map((item) => (
              <div key={item.metric} className="py-2 flex items-start justify-between gap-4 text-xs">
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                  {item.metric}
                </span>
                <span className="text-slate-600 dark:text-slate-400 text-right">
                  {item.purpose}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
