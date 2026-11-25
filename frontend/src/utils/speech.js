import { getLanguageMeta } from '../data/languages';

export function isSpeechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking() {
  if (!isSpeechSupported()) return;
  window.speechSynthesis.cancel();
}

export function speakText({ text, languageCode, rate = 1.0, onEnd, onError }) {
  if (!isSpeechSupported() || !text?.trim()) {
    onError?.('Text-to-speech is not supported in this browser.');
    return false;
  }

  window.speechSynthesis.cancel();

  const meta = getLanguageMeta(languageCode);
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = meta.bcp47;
  utterance.rate = rate;

  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    const exact = voices.find((v) => v.lang.toLowerCase() === meta.bcp47.toLowerCase());
    const prefix = voices.find((v) =>
      v.lang.toLowerCase().startsWith(languageCode.toLowerCase())
    );
    if (exact || prefix) {
      utterance.voice = exact || prefix;
    }
  }

  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();

  window.speechSynthesis.speak(utterance);
  return true;
}
