import { getLanguageMeta } from '../data/languages';

export function computeTextStats(text) {
  const value = text || '';
  const trimmed = value.trim();

  if (!trimmed) {
    return {
      characters: 0,
      charactersNoSpaces: 0,
      words: 0,
      sentences: 0,
    };
  }

  const characters = value.length;
  const charactersNoSpaces = value.replace(/\s+/g, '').length;

  // Handle CJK characters cleanly alongside space-delimited words
  const cjkMatches = trimmed.match(/[\u3040-\u30FF\u4E00-\u9FFF]/g) || [];
  const nonCjkText = trimmed.replace(/[\u3040-\u30FF\u4E00-\u9FFF]/g, ' ').trim();
  const nonCjkWords = nonCjkText ? nonCjkText.split(/\s+/).filter(Boolean).length : 0;
  const words = nonCjkWords + cjkMatches.length;

  const sentences = trimmed
    .split(/[.!?।؟。！？\n]+/)
    .map((s) => s.trim())
    .filter(Boolean).length;

  return {
    characters,
    charactersNoSpaces,
    words,
    sentences: Math.max(sentences, 1),
  };
}

export function downloadTranslationTxt(entry) {
  if (!entry) return;
  const srcMeta = getLanguageMeta(entry.source_language);
  const tgtMeta = getLanguageMeta(entry.target_language);
  const timestamp = entry.created_at || new Date().toISOString();
  const srcStats = computeTextStats(entry.original_text || entry.source_text || '');
  const tgtStats = computeTextStats(entry.translated_text || '');

  const lines = [
    '============================================================',
    '  MULTILINGUAL TEXT TRANSLATION & LANGUAGE ASSISTANT',
    '============================================================',
    `Timestamp       : ${timestamp}`,
    `Source Language : ${srcMeta.name} (${entry.source_language})`,
    `Target Language : ${tgtMeta.name} (${entry.target_language})`,
    `Engine / Model  : ${entry.model || 'Transformer NMT'}`,
    entry.latency_ms ? `Latency         : ${entry.latency_ms} ms` : null,
    '',
    '--- ORIGINAL TEXT ------------------------------------------',
    entry.original_text || entry.source_text || '',
    `[Stats: ${srcStats.words} words, ${srcStats.characters} chars, ${srcStats.sentences} sentences]`,
    '',
    '--- TRANSLATED TEXT ----------------------------------------',
    entry.translated_text || '',
    `[Stats: ${tgtStats.words} words, ${tgtStats.characters} chars, ${tgtStats.sentences} sentences]`,
    '============================================================',
  ]
    .filter((line) => line !== null)
    .join('\n');

  const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `translation-${entry.source_language}-to-${entry.target_language}-${Date.now()}.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
