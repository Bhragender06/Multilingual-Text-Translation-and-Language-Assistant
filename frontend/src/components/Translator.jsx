import React, { useState, useEffect, useRef } from 'react';
import { Eraser, Languages, Loader2, Sparkles, Volume2, VolumeX } from 'lucide-react';
import LanguageSelector from './LanguageSelector';
import TranslationOutput from './TranslationOutput';
import { SAMPLE_PHRASES, getLanguageMeta } from '../data/languages';
import { computeTextStats } from '../utils/textStats';
import { detectLanguage, translateText, toggleFavorite } from '../services/api';
import { speakText, stopSpeaking, isSpeechSupported } from '../utils/speech';

export default function Translator({
  settings,
  onTranslated,
  initialDraft,
  onClearInitialDraft,
}) {
  const [sourceText, setSourceText] = useState(
    'Hello, how are you? Natural language processing helps people communicate across borders.'
  );
  const [sourceLanguage, setSourceLanguage] = useState('auto');
  const [targetLanguage, setTargetLanguage] = useState('hi');
  const [detectedInfo, setDetectedInfo] = useState(null);
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isSpeakingSource, setIsSpeakingSource] = useState(false);

  const debounceRef = useRef(null);

  useEffect(() => {
    if (initialDraft) {
      setSourceText(initialDraft.source_text || initialDraft.original_text || '');
      setSourceLanguage(initialDraft.source_language || 'auto');
      setTargetLanguage(initialDraft.target_language || 'en');
      setResult(initialDraft);
      setError('');
      onClearInitialDraft?.();
    }
  }, [initialDraft, onClearInitialDraft]);

  // Live language detection when Auto-detect is active
  useEffect(() => {
    if (sourceLanguage !== 'auto' || !sourceText.trim()) {
      setDetectedInfo(null);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const info = await detectLanguage({ text: sourceText, settings });
        setDetectedInfo(info);
      } catch {
        // Ignore live detection errors
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [sourceText, sourceLanguage, settings]);

  // Optional auto-translate when typing
  useEffect(() => {
    if (!settings.autoTranslate || !sourceText.trim()) return;
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      handleTranslate();
    }, 650);
    return () => clearTimeout(debounceRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceText, sourceLanguage, targetLanguage, settings.autoTranslate]);

  const handleTranslate = async () => {
    const trimmed = sourceText.trim();
    if (!trimmed) {
      setError('Please enter some text to translate.');
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      const response = await translateText({
        text: trimmed,
        sourceLanguage,
        targetLanguage,
        saveHistory: settings.saveHistory,
        settings,
      });
      setResult(response);
      if (response.detected) {
        setDetectedInfo(response.detected);
      }
      onTranslated?.(response);
    } catch (err) {
      setError(err?.message || 'Translation failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSwap = () => {
    if (sourceLanguage === 'auto') return;
    const prevSource = sourceLanguage;
    const prevTarget = targetLanguage;
    setSourceLanguage(prevTarget);
    setTargetLanguage(prevSource);

    if (result?.translated_text) {
      setSourceText(result.translated_text);
      setResult(null);
    }
  };

  const handleSampleClick = (sample) => {
    setSourceText(sample.text);
    setSourceLanguage('auto');
    setTargetLanguage(sample.target);
    setResult(null);
    setError('');
  };

  const handleClear = () => {
    setSourceText('');
    setResult(null);
    setDetectedInfo(null);
    setError('');
    stopSpeaking();
    setIsSpeakingSource(false);
  };

  const handleSpeakSource = () => {
    if (!sourceText.trim()) return;
    if (isSpeakingSource) {
      stopSpeaking();
      setIsSpeakingSource(false);
      return;
    }
    const langCode =
      sourceLanguage === 'auto' ? detectedInfo?.language || 'en' : sourceLanguage;
    setIsSpeakingSource(true);
    speakText({
      text: sourceText,
      languageCode: langCode,
      rate: settings.speechRate,
      onEnd: () => setIsSpeakingSource(false),
      onError: () => setIsSpeakingSource(false),
    });
  };

  const handleToggleResultFavorite = async (entry) => {
    if (!entry?.id) return;
    const updated = await toggleFavorite({
      translationId: entry.id,
      isFavorite: Boolean(entry.is_favorite),
      settings,
    });
    setResult((prev) =>
      prev ? { ...prev, is_favorite: updated.is_favorite ? 1 : 0 } : prev
    );
    onTranslated?.();
  };

  const sourceStats = computeTextStats(sourceText);
  const activeSourceCode =
    sourceLanguage === 'auto' ? detectedInfo?.language || 'en' : sourceLanguage;
  const sourceMeta = getLanguageMeta(activeSourceCode);

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleTranslate();
    }
  };

  return (
    <div className="space-y-4">
      {/* Sample Quick-Try Chips */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
          <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
          Try a sample:
        </span>
        {SAMPLE_PHRASES.map((sample) => (
          <button
            key={sample.code}
            type="button"
            onClick={() => handleSampleClick(sample)}
            className="rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer"
          >
            {sample.label} → {getLanguageMeta(sample.target).name}
          </button>
        ))}
      </div>

      {/* Main Split-Pane Card */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <LanguageSelector
          sourceLanguage={sourceLanguage}
          targetLanguage={targetLanguage}
          detectedInfo={detectedInfo}
          onSourceChange={setSourceLanguage}
          onTargetChange={setTargetLanguage}
          onSwap={handleSwap}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200/80 dark:divide-slate-800">
          {/* Source Input Pane */}
          <div className="flex flex-col justify-between min-h-[280px] p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Source Text
              </span>
              {sourceText && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
                >
                  <Eraser className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
            </div>

            <textarea
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              onKeyDown={handleKeyDown}
              dir={sourceMeta.dir}
              rows={6}
              maxLength={5000}
              placeholder="Enter text to translate... (Ctrl+Enter to translate)"
              className="w-full flex-1 resize-none bg-transparent text-lg leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
            />

            <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 font-mono">
                <span>{sourceStats.characters} / 5000 chars</span>
                <span>•</span>
                <span>{sourceStats.words} words</span>
                <span>•</span>
                <span>{sourceStats.sentences} {sourceStats.sentences === 1 ? 'sentence' : 'sentences'}</span>
              </div>

              <div className="flex items-center gap-2">
                {isSpeechSupported() && (
                  <button
                    type="button"
                    onClick={handleSpeakSource}
                    disabled={!sourceText.trim()}
                    title={isSpeakingSource ? 'Stop reading source' : 'Listen to source text'}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    {isSpeakingSource ? (
                      <VolumeX className="h-3.5 w-3.5 text-indigo-600" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5" />
                    )}
                    Listen
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleTranslate}
                  disabled={isLoading || !sourceText.trim()}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] px-4 py-2 text-sm font-semibold text-white shadow-xs disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Languages className="h-4 w-4" />
                  )}
                  Translate
                </button>
              </div>
            </div>
          </div>

          {/* Target Output Pane */}
          <TranslationOutput
            result={result}
            targetLanguage={targetLanguage}
            isLoading={isLoading}
            error={error}
            speechRate={settings.speechRate}
            onToggleFavorite={handleToggleResultFavorite}
          />
        </div>
      </div>
    </div>
  );
}
