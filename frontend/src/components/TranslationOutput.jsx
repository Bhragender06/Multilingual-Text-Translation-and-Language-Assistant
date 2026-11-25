import React, { useState, useEffect } from 'react';
import {
  Check,
  Copy,
  Download,
  Loader2,
  Star,
  Volume2,
  VolumeX,
  Cpu,
  Clock,
} from 'lucide-react';
import { getLanguageMeta } from '../data/languages';
import { computeTextStats, downloadTranslationTxt } from '../utils/textStats';
import { speakText, stopSpeaking, isSpeechSupported } from '../utils/speech';

export default function TranslationOutput({
  result,
  targetLanguage,
  isLoading,
  error,
  speechRate,
  onToggleFavorite,
}) {
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const translatedText = result?.translated_text || '';
  const resolvedTarget = result?.target_language || targetLanguage;
  const targetMeta = getLanguageMeta(resolvedTarget);
  const stats = computeTextStats(translatedText);

  useEffect(() => {
    setIsSpeaking(false);
    stopSpeaking();
  }, [translatedText]);

  const handleCopy = async () => {
    if (!translatedText) return;
    try {
      await navigator.clipboard.writeText(translatedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API blocked
    }
  };

  const handleSpeak = () => {
    if (!translatedText) return;
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }
    setIsSpeaking(true);
    speakText({
      text: translatedText,
      languageCode: resolvedTarget,
      rate: speechRate,
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  return (
    <div className="flex flex-col justify-between h-full min-h-[280px] p-5 bg-slate-50/40 dark:bg-slate-900/30">
      {/* Top Status Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Translation ({targetMeta.name})
          </span>
          {result?.model && (
            <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/70 dark:border-indigo-800/60 px-2 py-0.5 text-[11px] font-mono text-indigo-700 dark:text-indigo-300">
              <Cpu className="h-3 w-3" />
              {result.model}
            </span>
          )}
        </div>

        {typeof result?.latency_ms === 'number' && (
          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-500 dark:text-slate-400">
            <Clock className="h-3 w-3" />
            {result.latency_ms} ms
          </span>
        )}
      </div>

      {/* Main Output Display */}
      <div className="flex-1 flex flex-col justify-start">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-14 text-slate-500 dark:text-slate-400 gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-600 dark:text-indigo-400" />
            <p className="text-sm font-medium">Generating contextual translation...</p>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-rose-200 dark:border-rose-900/70 bg-rose-50 dark:bg-rose-950/40 p-4 text-sm text-rose-700 dark:text-rose-300">
            <p className="font-semibold mb-1">Translation Error</p>
            <p>{error}</p>
          </div>
        ) : translatedText ? (
          <p
            dir={targetMeta.dir}
            className="text-lg sm:text-xl leading-relaxed text-slate-900 dark:text-slate-50 whitespace-pre-wrap break-words"
          >
            {translatedText}
          </p>
        ) : (
          <div className="flex flex-col justify-center py-12 text-slate-400 dark:text-slate-500">
            <p className="text-base">
              Translated text will appear here.
            </p>
            <p className="text-xs mt-1.5">
              Supports copy, text-to-speech playback, favorites, and `.txt` export.
            </p>
          </div>
        )}
      </div>

      {/* Bottom Toolbar & Statistics */}
      <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 font-mono">
          <span>{stats.characters} chars</span>
          <span>•</span>
          <span>{stats.words} words</span>
          <span>•</span>
          <span>{stats.sentences} {stats.sentences === 1 ? 'sentence' : 'sentences'}</span>
        </div>

        <div className="flex items-center gap-1.5">
          {isSpeechSupported() && (
            <button
              type="button"
              onClick={handleSpeak}
              disabled={!translatedText || isLoading}
              title={isSpeaking ? 'Stop speaking' : 'Listen to translation'}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium border transition-colors ${
                isSpeaking
                  ? 'border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer'
              }`}
            >
              {isSpeaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              {isSpeaking ? 'Stop' : 'Listen'}
            </button>
          )}

          <button
            type="button"
            onClick={handleCopy}
            disabled={!translatedText || isLoading}
            title="Copy translated text"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy
              </>
            )}
          </button>

          {result?.id && (
            <button
              type="button"
              onClick={() => onToggleFavorite?.(result)}
              title={result.is_favorite ? 'Remove from favorites' : 'Save to favorites'}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                result.is_favorite
                  ? 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <Star
                className={`h-3.5 w-3.5 ${result.is_favorite ? 'fill-amber-500 text-amber-500' : ''}`}
              />
            </button>
          )}

          <button
            type="button"
            onClick={() => downloadTranslationTxt(result)}
            disabled={!translatedText || isLoading}
            title="Download translation as TXT"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            TXT
          </button>
        </div>
      </div>
    </div>
  );
}
