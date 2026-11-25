import React from 'react';
import { ArrowRight, Clock, Star, Trash2, ExternalLink } from 'lucide-react';
import { getLanguageMeta } from '../data/languages';

export default function HistoryPanel({
  items = [],
  onSelectEntry,
  onToggleFavorite,
  onClearHistory,
  onViewAll,
}) {
  const recent = items.slice(0, 5);

  return (
    <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
            Recent Translations
          </h2>
          <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-mono text-slate-600 dark:text-slate-400">
            {items.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {items.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Open Full History
            <ExternalLink className="h-3 w-3" />
          </button>
        </div>
      </div>

      {recent.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400 py-4 text-center">
          No translation history yet. Translate a phrase above to save it here.
        </p>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {recent.map((item) => {
            const src = getLanguageMeta(item.source_language);
            const tgt = getLanguageMeta(item.target_language);
            const original = item.source_text || item.original_text || '';
            return (
              <div
                key={item.id}
                className="py-3 flex items-start justify-between gap-4 group"
              >
                <button
                  type="button"
                  onClick={() => onSelectEntry?.(item)}
                  className="flex-1 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-1">
                    <span>{src.name}</span>
                    <ArrowRight className="h-3 w-3" />
                    <span>{tgt.name}</span>
                    {item.via && (
                      <span className="ml-1 rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-500 dark:text-slate-400">
                        {item.via === 'flask' ? 'MarianMT' : 'Fallback'}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-800 dark:text-slate-200 line-clamp-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {original}
                  </p>
                  <p
                    dir={tgt.dir}
                    className="text-sm text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5"
                  >
                    {item.translated_text}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleFavorite?.(item)}
                  aria-label="Toggle favorite"
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Star
                    className={`h-4 w-4 ${
                      item.is_favorite
                        ? 'fill-amber-500 text-amber-500'
                        : 'text-slate-400 hover:text-amber-500'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
