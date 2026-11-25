export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English', bcp47: 'en-US', dir: 'ltr', marianCode: 'en' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', bcp47: 'hi-IN', dir: 'ltr', marianCode: 'hi' },
  { code: 'fr', name: 'French', nativeName: 'Français', bcp47: 'fr-FR', dir: 'ltr', marianCode: 'fr' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', bcp47: 'es-ES', dir: 'ltr', marianCode: 'es' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', bcp47: 'de-DE', dir: 'ltr', marianCode: 'de' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', bcp47: 'it-IT', dir: 'ltr', marianCode: 'it' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', bcp47: 'pt-PT', dir: 'ltr', marianCode: 'pt' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', bcp47: 'ar-SA', dir: 'rtl', marianCode: 'ar' },
  { code: 'zh', name: 'Chinese', nativeName: '中文', bcp47: 'zh-CN', dir: 'ltr', marianCode: 'zh' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', bcp47: 'ja-JP', dir: 'ltr', marianCode: 'jap' },
];

export const LANGUAGE_MAP = Object.fromEntries(
  SUPPORTED_LANGUAGES.map((lang) => [lang.code, lang])
);

export function getLanguageMeta(code) {
  return (
    LANGUAGE_MAP[code] || {
      code,
      name: code?.toUpperCase() || 'Unknown',
      nativeName: code?.toUpperCase() || 'Unknown',
      bcp47: code || 'en-US',
      dir: 'ltr',
      marianCode: code || 'en',
    }
  );
}

export const SAMPLE_PHRASES = [
  {
    label: 'English',
    code: 'en',
    target: 'hi',
    text: 'Hello, how are you? Natural language processing helps people communicate across borders.',
  },
  {
    label: 'Hindi',
    code: 'hi',
    target: 'en',
    text: 'नमस्ते, आप कैसे हैं? यह अनुवाद प्रणाली विभिन्न भाषाओं को जोड़ती है।',
  },
  {
    label: 'French',
    code: 'fr',
    target: 'en',
    text: 'Bonjour ! Les modèles de traduction neuronale comprennent le contexte des phrases.',
  },
  {
    label: 'Spanish',
    code: 'es',
    target: 'en',
    text: 'Hola, ¿cómo estás? La inteligencia artificial facilita el aprendizaje de idiomas.',
  },
  {
    label: 'Arabic',
    code: 'ar',
    target: 'en',
    text: 'مرحبا، كيف حالك؟ تساعد الترجمة الآلية في التواصل العالمي.',
  },
  {
    label: 'Japanese',
    code: 'ja',
    target: 'en',
    text: 'こんにちは、お元気ですか？機械翻訳は言語の壁を越えます。',
  },
];

export const TECH_STACK = [
  { layer: 'Frontend', tech: 'React + Vite + Tailwind CSS' },
  { layer: 'Backend', tech: 'Python + Flask' },
  { layer: 'Translation', tech: 'Hugging Face Transformers (MarianMT)' },
  { layer: 'Deep Learning', tech: 'PyTorch' },
  { layer: 'Language Detection', tech: 'langdetect / fastText + Script Heuristics' },
  { layer: 'Text-to-Speech', tech: 'Browser Speech Synthesis API' },
  { layer: 'Database', tech: 'SQLite (translation_history & favorites)' },
];

export const API_ENDPOINTS = [
  { method: 'POST', path: '/api/translate', purpose: 'Translate input text with MarianMT or pivot model' },
  { method: 'POST', path: '/api/detect-language', purpose: 'Detect the source language and confidence' },
  { method: 'GET', path: '/api/history', purpose: 'Retrieve saved translation history (supports search)' },
  { method: 'DELETE', path: '/api/history', purpose: 'Clear all translation history and favorites' },
  { method: 'GET', path: '/api/favorites', purpose: 'Retrieve bookmarked translations' },
  { method: 'POST', path: '/api/favorites', purpose: 'Add or remove a translation favorite' },
];

export const EVALUATION_METRICS = [
  { metric: 'BLEU', purpose: 'Compare generated translations against reference n-grams' },
  { metric: 'chrF', purpose: 'Character-level F-score comparison with reference translations' },
  { metric: 'Latency', purpose: 'Measure end-to-end translation response time (ms)' },
  { metric: 'Language Coverage', purpose: '10 core languages (90 directed language pairs)' },
  { metric: 'Human Evaluation', purpose: 'Assess semantic fidelity, fluency, and readability' },
];
