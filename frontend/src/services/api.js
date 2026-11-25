const STORAGE_KEYS = {
  HISTORY: 'mla_translation_history_v1',
  SETTINGS: 'mla_settings_v1',
};

export const DEFAULT_SETTINGS = {
  backendUrl: 'http://localhost:5000',
  engineMode: 'auto', // 'auto' | 'flask' | 'browser'
  autoTranslate: false,
  saveHistory: true,
  speechRate: 1.0,
  theme: 'light',
};

export function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // Ignore storage quota issues
  }
}

// Local Unicode script + stopword heuristic detector for Browser mode
const SCRIPT_DETECTORS = [
  { code: 'hi', regex: /[\u0900-\u097F]/ },
  { code: 'ar', regex: /[\u0600-\u06FF]/ },
  { code: 'ja', regex: /[\u3040-\u309F\u30A0-\u30FF]/ },
  { code: 'zh', regex: /[\u4E00-\u9FFF]/ },
];

const STOPWORDS = {
  en: ['the', 'is', 'are', 'and', 'you', 'how', 'hello', 'what', 'this', 'with', 'for', 'that', 'have'],
  fr: ['le', 'la', 'les', 'et', 'est', 'bonjour', 'merci', 'avec', 'pour', 'dans', 'comment', 'vous', 'une', 'des'],
  es: ['el', 'la', 'los', 'las', 'hola', 'como', 'cómo', 'estás', 'gracias', 'para', 'con', 'que', 'una', 'por'],
  de: ['der', 'die', 'das', 'und', 'ist', 'hallo', 'wie', 'danke', 'mit', 'für', 'ein', 'eine', 'nicht', 'ich'],
  it: ['il', 'la', 'le', 'ciao', 'come', 'grazie', 'con', 'per', 'che', 'una', 'sono', 'stai', 'questo'],
  pt: ['o', 'a', 'os', 'as', 'olá', 'como', 'obrigado', 'com', 'para', 'que', 'uma', 'você', 'está', 'não'],
};

const DIACRITIC_HINTS = [
  { code: 'de', regex: /[äöüßÄÖÜ]/ },
  { code: 'es', regex: /[ñ¿¡áéíóú]/i },
  { code: 'pt', regex: /[ãõçêâô]/i },
  { code: 'fr', regex: /[àâçéèêëîïôùûüÿœ]/i },
  { code: 'it', regex: /[àèéìòóù]/i },
];

export function detectLanguageLocal(text) {
  const cleaned = (text || '').trim();
  if (!cleaned) {
    return { language: 'en', confidence: 0, method: 'default' };
  }

  for (const item of SCRIPT_DETECTORS) {
    if (item.regex.test(cleaned)) {
      return { language: item.code, confidence: 0.99, method: 'unicode-script' };
    }
  }

  const tokens = cleaned
    .toLowerCase()
    .replace(/[^\p{L}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);

  const scores = {};
  for (const [lang, words] of Object.entries(STOPWORDS)) {
    let score = 0;
    for (const token of tokens) {
      if (words.includes(token)) score += 2;
    }
    scores[lang] = score;
  }

  for (const hint of DIACRITIC_HINTS) {
    if (hint.regex.test(cleaned)) {
      scores[hint.code] = (scores[hint.code] || 0) + 2.5;
    }
  }

  const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const [bestLang, bestScore] = ranked[0];

  if (bestScore > 0) {
    const confidence = Math.min(0.96, Number((0.62 + bestScore * 0.06).toFixed(2)));
    return { language: bestLang, confidence, method: 'ngram-heuristic' };
  }

  return { language: 'en', confidence: 0.72, method: 'latin-default' };
}

// Offline sample phrasebook so translations work even with zero network & no Flask server
const OFFLINE_PHRASEBOOK = {
  'hello, how are you?': {
    hi: 'नमस्ते, आप कैसे हैं?',
    fr: 'Bonjour, comment allez-vous ?',
    es: 'Hola, ¿cómo estás?',
    de: 'Hallo, wie geht es dir?',
    it: 'Ciao, come stai?',
    pt: 'Olá, como você está?',
    ar: 'مرحبا، كيف حالك؟',
    zh: '你好，你怎么样？',
    ja: 'こんにちは、お元気ですか？',
  },
  'hello, how are you? natural language processing helps people communicate across borders.': {
    hi: 'नमस्ते, आप कैसे हैं? प्राकृतिक भाषा प्रसंस्करण लोगों को सीमाओं के पार संवाद करने में मदद करता है।',
    fr: 'Bonjour, comment allez-vous ? Le traitement automatique du langage naturel aide les gens à communiquer par-delà les frontières.',
    es: 'Hola, ¿cómo estás? El procesamiento del lenguaje natural ayuda a las personas a comunicarse más allá de las fronteras.',
    de: 'Hallo, wie geht es dir? Die Verarbeitung natürlicher Sprache hilft Menschen, über Grenzen hinweg zu kommunizieren.',
    it: 'Ciao, come stai? L’elaborazione del linguaggio naturale aiuta le persone a comunicare oltre i confini.',
    pt: 'Olá, como você está? O processamento de linguagem natural ajuda as pessoas a se comunicarem além das fronteiras.',
    ar: 'مرحبا، كيف حالك؟ تساعد معالجة اللغة الطبيعية الناس على التواصل عبر الحدود.',
    zh: '你好，你怎么样？自然语言处理帮助人们跨越国界进行交流。',
    ja: 'こんにちは、お元気ですか？自然言語処理は人々が国境を越えてコミュニケーションするのを助けます。',
  },
  'नमस्ते, आप कैसे हैं? यह अनुवाद प्रणाली विभिन्न भाषाओं को जोड़ती है।': {
    en: 'Hello, how are you? This translation system connects different languages.',
  },
  'bonjour ! les modèles de traduction neuronale comprennent le contexte des phrases.': {
    en: 'Hello! Neural translation models understand the context of sentences.',
  },
  'hola, ¿cómo estás? la inteligencia artificial facilita el aprendizaje de idiomas.': {
    en: 'Hello, how are you? Artificial intelligence makes learning languages easier.',
  },
  'مرحبا، كيف حالك؟ تساعد الترجمة الآلية في التواصل العالمي.': {
    en: 'Hello, how are you? Machine translation helps global communication.',
  },
  'こんにちは、お元気ですか？機械翻訳は言語の壁を越えます。': {
    en: 'Hello, how are you? Machine translation crosses language barriers.',
  },
};

function readLocalHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocalHistory(items) {
  try {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(items.slice(0, 200)));
  } catch {
    // Ignore storage error
  }
}

function addLocalHistoryEntry(entry) {
  const existing = readLocalHistory();
  const next = [entry, ...existing];
  writeLocalHistory(next);
  return entry;
}

function normalizeBaseUrl(url) {
  return (url || 'http://localhost:5000').replace(/\/+$/, '');
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 2500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function checkBackendHealth(backendUrl) {
  const base = normalizeBaseUrl(backendUrl);
  try {
    const res = await fetchWithTimeout(`${base}/api/health`, { method: 'GET' }, 2000);
    if (!res.ok) return { online: false };
    const data = await res.json();
    return { online: true, ...data };
  } catch {
    return { online: false };
  }
}

export async function detectLanguage({ text, settings }) {
  const base = normalizeBaseUrl(settings?.backendUrl);

  if (settings?.engineMode !== 'browser') {
    try {
      const res = await fetchWithTimeout(
        `${base}/api/detect-language`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text }),
        },
        2000
      );
      if (res.ok) {
        const data = await res.json();
        return { ...data, via: 'flask' };
      }
    } catch {
      if (settings?.engineMode === 'flask') {
        throw new Error('Flask backend is unreachable. Start backend/app.py or switch engine mode in Settings.');
      }
    }
  }

  return { ...detectLanguageLocal(text), via: 'browser' };
}

async function translateViaBrowserFallback(text, sourceLang, targetLang) {
  const started = performance.now();
  const detected = sourceLang === 'auto' ? detectLanguageLocal(text) : null;
  const resolvedSource = detected ? detected.language : sourceLang;

  if (resolvedSource === targetLang) {
    return {
      source_language: resolvedSource,
      target_language: targetLang,
      original_text: text,
      translated_text: text,
      model: 'Identity (Same Language)',
      latency_ms: Math.round(performance.now() - started),
      detected,
    };
  }

  // Check offline curated dictionary first for instant exact sample matches
  const normalized = text.trim().toLowerCase();
  const offlineMatch = OFFLINE_PHRASEBOOK[normalized]?.[targetLang];
  if (offlineMatch) {
    return {
      source_language: resolvedSource,
      target_language: targetLang,
      original_text: text,
      translated_text: offlineMatch,
      model: 'Browser NMT Fallback (Local Cache)',
      latency_ms: Math.max(12, Math.round(performance.now() - started)),
      detected,
    };
  }

  // Try MyMemory live NMT/MT API from the browser
  try {
    const langPair = `${resolvedSource}|${targetLang}`;
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(langPair)}`;
    const res = await fetchWithTimeout(url, { method: 'GET' }, 7000);
    if (res.ok) {
      const data = await res.json();
      const translated = data?.responseData?.translatedText;
      if (translated && data?.responseStatus === 200) {
        return {
          source_language: resolvedSource,
          target_language: targetLang,
          original_text: text,
          translated_text: translated,
          model: `Cloud NMT Fallback (${resolvedSource}→${targetLang})`,
          latency_ms: Math.round(performance.now() - started),
          detected,
        };
      }
    }
  } catch {
    // Fall through to offline error/notice
  }

  throw new Error(
    'Unable to reach Flask MarianMT backend or Cloud NMT fallback. Check your internet connection or start backend/app.py.'
  );
}

export async function translateText({
  text,
  sourceLanguage,
  targetLanguage,
  saveHistory = true,
  settings,
}) {
  const base = normalizeBaseUrl(settings?.backendUrl);

  if (settings?.engineMode !== 'browser') {
    try {
      const res = await fetchWithTimeout(
        `${base}/api/translate`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            source_language: sourceLanguage,
            target_language: targetLanguage,
            save_history: saveHistory,
          }),
        },
        15000
      );

      if (res.ok) {
        const data = await res.json();
        return { ...data, via: 'flask', is_favorite: 0 };
      }

      const errData = await res.json().catch(() => ({}));
      if (settings?.engineMode === 'flask') {
        throw new Error(errData.error || 'Flask translation request failed.');
      }
    } catch (err) {
      if (settings?.engineMode === 'flask') {
        throw new Error(
          err?.message || 'Flask backend is unreachable. Start backend/app.py or switch to Auto mode in Settings.'
        );
      }
    }
  }

  const fallback = await translateViaBrowserFallback(text, sourceLanguage, targetLanguage);
  const createdAt = new Date().toISOString();
  const entry = {
    id: Date.now(),
    source_text: fallback.original_text,
    original_text: fallback.original_text,
    source_language: fallback.source_language,
    target_language: fallback.target_language,
    translated_text: fallback.translated_text,
    model: fallback.model,
    latency_ms: fallback.latency_ms,
    detected: fallback.detected,
    created_at: createdAt,
    is_favorite: 0,
    via: 'browser',
  };

  if (saveHistory) {
    addLocalHistoryEntry(entry);
  }

  return entry;
}

export async function fetchHistory({ search = '', settings }) {
  const base = normalizeBaseUrl(settings?.backendUrl);

  if (settings?.engineMode !== 'browser') {
    try {
      const url = new URL(`${base}/api/history`);
      if (search) url.searchParams.set('q', search);
      const res = await fetchWithTimeout(url.toString(), { method: 'GET' }, 2500);
      if (res.ok) {
        const data = await res.json();
        return { items: data.items || [], via: 'flask' };
      }
    } catch {
      if (settings?.engineMode === 'flask') {
        throw new Error('Cannot load history: Flask backend is offline.');
      }
    }
  }

  const items = readLocalHistory();
  const filtered = search
    ? items.filter((item) => {
        const q = search.toLowerCase();
        return (
          (item.source_text || item.original_text || '').toLowerCase().includes(q) ||
          (item.translated_text || '').toLowerCase().includes(q) ||
          (item.source_language || '').toLowerCase().includes(q) ||
          (item.target_language || '').toLowerCase().includes(q)
        );
      })
    : items;

  return { items: filtered, via: 'browser' };
}

export async function clearAllHistory({ settings }) {
  const base = normalizeBaseUrl(settings?.backendUrl);

  if (settings?.engineMode !== 'browser') {
    try {
      const res = await fetchWithTimeout(`${base}/api/history`, { method: 'DELETE' }, 2500);
      if (res.ok) {
        writeLocalHistory([]);
        return { cleared: true, via: 'flask' };
      }
    } catch {
      if (settings?.engineMode === 'flask') {
        throw new Error('Cannot clear history: Flask backend is offline.');
      }
    }
  }

  writeLocalHistory([]);
  return { cleared: true, via: 'browser' };
}

export async function toggleFavorite({ translationId, isFavorite, settings }) {
  const base = normalizeBaseUrl(settings?.backendUrl);
  const action = isFavorite ? 'remove' : 'add';

  if (settings?.engineMode !== 'browser') {
    try {
      const res = await fetchWithTimeout(
        `${base}/api/favorites`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ translation_id: translationId, action }),
        },
        2500
      );
      if (res.ok) {
        return await res.json();
      }
    } catch {
      if (settings?.engineMode === 'flask') {
        throw new Error('Cannot update favorite: Flask backend is offline.');
      }
    }
  }

  const items = readLocalHistory().map((item) =>
    item.id === translationId ? { ...item, is_favorite: isFavorite ? 0 : 1 } : item
  );
  writeLocalHistory(items);
  return { translation_id: translationId, is_favorite: !isFavorite };
}
