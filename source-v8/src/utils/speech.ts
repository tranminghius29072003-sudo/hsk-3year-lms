import type { LangMode } from '../types/lms';

const PREFERRED_VOICES: Record<'zh' | 'en' | 'vi', string[]> = {
  zh: ['Xiaoxiao', 'Yunxi', 'Xiaoyi', 'Yunjian', 'Google 普通话', 'Tingting', 'zh-CN'],
  en: ['Jenny', 'Aria', 'Guy', 'Sonia', 'Ryan', 'Google US English', 'Google UK English', 'Samantha', 'en-US', 'en-GB'],
  vi: ['HoaiMy', 'NamMinh', 'Google Tiếng Việt', 'An', 'vi-VN'],
};

let cachedVoices: SpeechSynthesisVoice[] = [];
let customVoiceNames: Partial<Record<'zh' | 'en' | 'vi', string>> = {};
let defaultSpeechRate = 0.9;

function refreshVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const list = window.speechSynthesis.getVoices();
  if (list.length > 0) cachedVoices = list;
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoices();
  window.speechSynthesis.onvoiceschanged = () => refreshVoices();
}

export function getAvailableVoices(lang: 'zh' | 'en' | 'vi'): SpeechSynthesisVoice[] {
  const all = refreshVoices();
  const prefix = lang === 'zh' ? 'zh' : lang === 'en' ? 'en' : 'vi';
  return all.filter((v) => v.lang.toLowerCase().startsWith(prefix));
}

export function setPreferredVoice(lang: 'zh' | 'en' | 'vi', voiceName: string): void {
  customVoiceNames[lang] = voiceName;
}

export function setSpeechRate(rate: number): void {
  defaultSpeechRate = Math.max(0.5, Math.min(1.5, rate));
}

export function pickBestVoice(lang: 'zh' | 'en' | 'vi'): SpeechSynthesisVoice | null {
  const pool = getAvailableVoices(lang);
  if (!pool.length) return null;

  const custom = customVoiceNames[lang];
  if (custom) {
    const exact = pool.find((v) => v.name === custom);
    if (exact) return exact;
  }

  for (const hint of PREFERRED_VOICES[lang]) {
    const found = pool.find(
      (v) => v.name.toLowerCase().includes(hint.toLowerCase()) || v.lang.toLowerCase().includes(hint.toLowerCase())
    );
    if (found) return found;
  }
  return pool[0];
}

function speakWithLang(text: string, lang: 'zh' | 'en' | 'vi', rate?: number, onEnd?: () => void): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) {
    onEnd?.();
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = lang === 'zh' ? 'zh-CN' : lang === 'en' ? 'en-US' : 'vi-VN';
  const voice = pickBestVoice(lang);
  if (voice) utter.voice = voice;
  utter.rate = rate ?? defaultSpeechRate;
  if (onEnd) utter.onend = onEnd;
  window.speechSynthesis.speak(utter);
}

export function speakChinese(text: string, rate?: number, onEnd?: () => void): void {
  speakWithLang(text, 'zh', rate ?? 0.88, onEnd);
}

export function speakEnglish(text: string, rate?: number, onEnd?: () => void): void {
  speakWithLang(text, 'en', rate ?? 0.94, onEnd);
}

export function speakVietnamese(text: string, onEnd?: () => void): void {
  speakWithLang(text, 'vi', 0.96, onEnd);
}

export function speakTarget(text: string, mode: LangMode, rate?: number, onEnd?: () => void): void {
  if (mode === 'en') speakEnglish(text, rate, onEnd);
  else speakChinese(text, rate, onEnd);
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export interface SpeechRecognitionResultEvent {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

export interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: SpeechRecognitionResultEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function createSpeechRecognizer(lang: 'zh' | 'en' = 'zh'): BrowserSpeechRecognition | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => BrowserSpeechRecognition;
    webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
  };
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = lang === 'en' ? 'en-US' : 'zh-CN';
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  return rec;
}

export function createChineseRecognizer(): BrowserSpeechRecognition | null {
  return createSpeechRecognizer('zh');
}
