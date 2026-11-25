import React, { useState, useMemo } from 'react';
import {
  ArrowRight,
  Copy,
  Check,
  Download,
  Search,
  Star,
  Trash2,
  Volume2,
  VolumeX,
  RotateCcw,
} from 'lucide-react';
import { SUPPORTED_LANGUAGES, getLanguageMeta } from '../data/languages';
import { downloadTranslationTxt } from '../utils/textStats';
import { speakText, stopSpeaking, isSpeechSupported } from '../utils/speech';

export default function History({
  items = [],
  settings,
  onToggleFavorite,
  onClearHistory,
  onRestoreToTranslator,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [tab, setTab] = useState('all'); // 'all' | 'favorites'
  const [langFilter, setLangFilter] = useState('all');
  const [confirmClear, setConfirmClear] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [speakingId, setSpeakingId] = useState(null);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (tab === 'favorites' && !item.is_favorite) return false;
      if (
        langFilter !== 'all' &&
        item.source_language !== langFilter &&
        item.target_language !== langFilter
      ) {
        return false;
      }
      if (!q) return true;
      const original = (item.source_text || item.original_text || '').toLowerCase();
      const translated = (item.translated_text || '').toLowerCase();
      return (
        original.includes(q) ||
        translated.includes(q) ||
        item.source_language?.toLowerCase().includes(q) ||
        item.target_language?.toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery, tab, langFilter]);

  const favoritesCount = useMemo(
    () => items.filter((item) => Boolean(item.is_favorite)).length,
    [items]
  );

  const handleCopy = async (item) => {
    try {
      await navigator.clipboard.writeText(item.translated_text || '');
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleSpeak = (item) => {
    if (speakingId === item.id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    setSpeakingId(item.id);
    speakText({
      text: item.translated_text,
      languageCode: item.target_language,
      rate: settings.speechRate,
      onEnd: () => setSpeakingId(null),
      onError: () => setSpeakingId(null),
    });
  };

  const handleClearConfirm = async () => {
    await onClearHistory();
    setConfirmClear(false);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-50">
            Translation History &amp; Favorites
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Search past translations, bookmark favorites, export TXT files, or restore into the studio.
          </p>
        </div>

        {items.length > 0 && (
          <div className="flex items-center gap-2">
            {confirmClear ? (
              <div className="inline-flex items-center gap-2 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 px-3 py-1.5">
                <span className="text-xs font-medium text-rose-700 dark:text-rose-300">
                  Clear all {items.length} entries?
                </span>
                <button
                  type="button"
                  onClick={handleClearConfirm}
                  className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="rounded-lg px-2 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 dark:border-rose-800/70 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear History
              </button>
            )}
          </div>
        )}
      </div>

      {/* Filters Bar */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-col md:flex-row md:items-center gap-3">
        <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
          <button
            type="button"
            onClick={() => setTab('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'all'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            All ({items.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('favorites')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'favorites'
                ? 'bg-white dark:bg-slate-700 text-amber-600 dark:text-amber-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <Star className="h-3.5 w-3.5" />
            Favorites ({favoritesCount})
          </button>
        </div>

        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search original text, translated text, or language code..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <select
          value={langFilter}
          onChange={(e) => setLangFilter(e.target.value)}
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 focus:border-indigo-500 focus:outline-none"
        >
          <option value="all">All Languages</option>
          {SUPPORTED_LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.name} ({lang.code})
            </option>
          ))}
        </select>
      </div>

      {/* Results List */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/40 p-12 text-center">
          <p className="text-base font-medium text-slate-700 dark:text-slate-300">
            No matching translations found
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {items.length === 0
              ? 'Translate your first sentence on the Translator tab to build your history.'
              : 'Try clearing your search query or switching filters.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => {
            const src = getLanguageMeta(item.source_language);
            const tgt = getLanguageMeta(item.target_language);
            const original = item.source_text || item.original_text || '';
            const timestamp = item.created_at
              ? new Date(item.created_at).toLocaleString()
              : '';

            return (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs transition-shadow hover:shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                    <span className="rounded-md bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 text-indigo-700 dark:text-indigo-300">
                      {src.name} ({src.code})
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                    <span className="rounded-md bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 text-emerald-700 dark:text-emerald-300">
                      {tgt.name} ({tgt.code})
                    </span>
                    {timestamp && (
                      <span className="font-mono font-normal text-slate-400 dark:text-slate-500">
                        {timestamp}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    {isSpeechSupported() && (
                      <button
                        type="button"
                        onClick={() => handleSpeak(item)}
                        title="Listen to translation"
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-600 cursor-pointer"
                      >
                        {speakingId === item.id ? (
                          <VolumeX className="h-4 w-4 text-indigo-600" />
                        ) : (
                          <Volume2 className="h-4 w-4" />
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      title="Copy translation"
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
                    >
                      {copiedId === item.id ? (
                        <Check className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => downloadTranslationTxt(item)}
                      title="Download as TXT"
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
                    >
                      <Download className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleFavorite?.(item)}
                      title={item.is_favorite ? 'Remove favorite' : 'Favorite'}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          item.is_favorite
                            ? 'fill-amber-500 text-amber-500'
                            : 'hover:text-amber-500'
                        }`}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => onRestoreToTranslator?.(item)}
                      title="Open in Translator"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 ml-1 cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Restore
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                      Original
                    </p>
                    <p dir={src.dir} className="text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                      {original}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                      Translated
                    </p>
                    <p dir={tgt.dir} className="text-sm font-medium text-slate-900 dark:text-slate-50 whitespace-pre-wrap">
                      {item.translated_text}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
