import type { LangMode } from '../types/lms';

export type VoiceEngine = 'studio' | 'google' | 'browser';
export type EnglishAccent = 'en-US' | 'en-GB';

const STORAGE_ENGINE_KEY = 'ming_hius_voice_engine_v1';
const STORAGE_ACCENT_KEY = 'ming_hius_en_accent_v1';
const STORAGE_RATE_KEY = 'ming_hius_speech_rate_v1';

const PREFERRED_VOICES: Record<'zh' | 'en' | 'vi', string[]> = {
  zh: ['Xiaoxiao Online', 'Yunxi Online', 'Xiaoyi Online', 'Yunjian Online', 'Xiaoxiao', 'Yunxi', 'Google 普通话', 'Tingting', 'zh-CN'],
  en: ['Jenny Online', 'Aria Online', 'Guy Online', 'Sonia Online', 'Ryan Online', 'Google US English', 'Google UK English', 'Samantha', 'en-US', 'en-GB'],
  vi: ['HoaiMy Online', 'NamMinh Online', 'HoaiMy', 'NamMinh', 'Google Tiếng Việt', 'vi-VN'],
};

let cachedVoices: SpeechSynthesisVoice[] = [];
let customVoiceNames: Partial<Record<'zh' | 'en' | 'vi', string>> = {};
let defaultSpeechRate = loadStoredRate();
let activeEngine: VoiceEngine = loadStoredEngine();
let activeEnAccent: EnglishAccent = loadStoredAccent();

let currentAudio: HTMLAudioElement | null = null;
let playbackSessionId = 0;

function loadStoredEngine(): VoiceEngine {
  try {
    const v = localStorage.getItem(STORAGE_ENGINE_KEY);
    if (v === 'studio' || v === 'google' || v === 'browser') return v;
  } catch {
    // ignore storage errors
  }
  return 'studio';
}

function loadStoredAccent(): EnglishAccent {
  try {
    const v = localStorage.getItem(STORAGE_ACCENT_KEY);
    if (v === 'en-US' || v === 'en-GB') return v;
  } catch {
    // ignore
  }
  return 'en-US';
}

function loadStoredRate(): number {
  try {
    const raw = localStorage.getItem(STORAGE_RATE_KEY);
    const n = raw ? Number(raw) : NaN;
    if (!Number.isNaN(n) && n >= 0.5 && n <= 1.5) return n;
  } catch {
    // ignore
  }
  return 0.95;
}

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

export function getVoiceEngine(): VoiceEngine {
  return activeEngine;
}

export function setVoiceEngine(engine: VoiceEngine): void {
  activeEngine = engine;
  try {
    localStorage.setItem(STORAGE_ENGINE_KEY, engine);
  } catch {
    // ignore
  }
}

export function getEnglishAccent(): EnglishAccent {
  return activeEnAccent;
}

export function setEnglishAccent(accent: EnglishAccent): void {
  activeEnAccent = accent;
  try {
    localStorage.setItem(STORAGE_ACCENT_KEY, accent);
  } catch {
    // ignore
  }
}

export function getSpeechRate(): number {
  return defaultSpeechRate;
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
  try {
    localStorage.setItem(STORAGE_RATE_KEY, String(defaultSpeechRate));
  } catch {
    // ignore
  }
}

export function pickBestVoice(lang: 'zh' | 'en' | 'vi'): SpeechSynthesisVoice | null {
  const pool = getAvailableVoices(lang);
  if (!pool.length) return null;

  const custom = customVoiceNames[lang];
  if (custom) {
    const exact = pool.find((v) => v.name === custom);
    if (exact) return exact;
  }

  // Prefer natural/neural/online voices over robotic SAPI5 Desktop voices
  const naturalPool = pool.filter((v) => /natural|neural|online|google/i.test(v.name));
  const searchPool = naturalPool.length > 0 ? naturalPool : pool;

  for (const hint of PREFERRED_VOICES[lang]) {
    const found = searchPool.find(
      (v) => v.name.toLowerCase().includes(hint.toLowerCase()) || v.lang.toLowerCase().includes(hint.toLowerCase())
    );
    if (found) return found;
  }
  return searchPool[0];
}

function cleanTextForSpeech(raw: string): string {
  return raw
    .replace(/\[.*?\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitIntoChunks(text: string, maxLen = 140): string[] {
  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];

  const parts = cleaned.split(/(?<=[。！？!?;；\n])/).map((s) => s.trim()).filter(Boolean);
  const chunks: string[] = [];
  let buf = '';

  for (const p of parts) {
    if ((buf + ' ' + p).trim().length <= maxLen) {
      buf = (buf ? buf + ' ' : '') + p;
    } else {
      if (buf) chunks.push(buf);
      if (p.length <= maxLen) {
        buf = p;
      } else {
        // Further split long clause by comma or spaces
        const subParts = p.split(/(?<=[,，、])/).map((s) => s.trim()).filter(Boolean);
        let sub = '';
        for (const sp of subParts) {
          if ((sub + ' ' + sp).trim().length <= maxLen) {
            sub = (sub ? sub + ' ' : '') + sp;
          } else {
            if (sub) chunks.push(sub);
            sub = sp.slice(0, maxLen);
          }
        }
        buf = sub;
      }
    }
  }
  if (buf) chunks.push(buf);
  return chunks;
}

function buildAudioUrls(chunk: string, lang: 'zh' | 'en' | 'vi', engine: VoiceEngine): string[] {
  const encoded = encodeURIComponent(chunk);
  const googleLang = lang === 'zh' ? 'zh-CN' : lang === 'en' ? activeEnAccent : 'vi';
  const googleUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${googleLang}&q=${encoded}`;

  if (engine === 'google') {
    return [googleUrl];
  }

  // 'studio' mode: highest-naturalness free neural / human audio per language
  if (lang === 'zh') {
    const baiduUrl = `https://fanyi.baidu.com/gettts?lan=zh&text=${encoded}&spd=4&source=web`;
    return [baiduUrl, googleUrl];
  }

  if (lang === 'en') {
    const isShortWord = /^[A-Za-z][A-Za-z\s'-]{0,28}$/.test(chunk) && chunk.split(/\s+/).length <= 3;
    if (isShortWord) {
      const youdaoType = activeEnAccent === 'en-GB' ? 1 : 2;
      const youdaoUrl = `https://dict.youdao.com/dictvoice?audio=${encoded}&type=${youdaoType}`;
      return [youdaoUrl, googleUrl];
    }
    return [googleUrl];
  }

  // Vietnamese: Google Neural WaveNet
  return [googleUrl];
}

function speakWithBrowserFallback(text: string, lang: 'zh' | 'en' | 'vi', rate: number, sessionId: number, onEnd?: () => void): void {
  if (sessionId !== playbackSessionId) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) {
    onEnd?.();
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = lang === 'zh' ? 'zh-CN' : lang === 'en' ? activeEnAccent : 'vi-VN';
  const voice = pickBestVoice(lang);
  if (voice) utter.voice = voice;
  utter.rate = Math.max(0.55, Math.min(1.4, rate));
  utter.onend = () => {
    if (sessionId === playbackSessionId) onEnd?.();
  };
  utter.onerror = () => {
    if (sessionId === playbackSessionId) onEnd?.();
  };
  window.speechSynthesis.speak(utter);
}

function playSingleAudioUrl(url: string, rate: number, sessionId: number): Promise<boolean> {
  return new Promise((resolve) => {
    if (sessionId !== playbackSessionId) {
      resolve(false);
      return;
    }
    const audio = new Audio(url);
    audio.preload = 'auto';
    audio.playbackRate = Math.max(0.6, Math.min(1.4, rate));
    // Preserve natural voice pitch when slowing down or speeding up
    const pitchAudio = audio as HTMLAudioElement & {
      preservesPitch?: boolean;
      webkitPreservesPitch?: boolean;
    };
    if ('preservesPitch' in pitchAudio) pitchAudio.preservesPitch = true;
    if ('webkitPreservesPitch' in pitchAudio) pitchAudio.webkitPreservesPitch = true;

    currentAudio = audio;
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeoutId);
      if (currentAudio === audio) currentAudio = null;
      resolve(ok);
    };

    const timeoutId = window.setTimeout(() => {
      audio.pause();
      finish(false);
    }, 6500);

    audio.onended = () => finish(true);
    audio.onerror = () => finish(false);

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => finish(false));
    }
  });
}

async function speakWithNeuralAudio(
  text: string,
  lang: 'zh' | 'en' | 'vi',
  rate: number,
  sessionId: number,
  onEnd?: () => void
): Promise<void> {
  const chunks = splitIntoChunks(text);
  if (chunks.length === 0) {
    onEnd?.();
    return;
  }

  for (const chunk of chunks) {
    if (sessionId !== playbackSessionId) return;
    const urls = buildAudioUrls(chunk, lang, activeEngine);
    let played = false;

    for (const url of urls) {
      if (sessionId !== playbackSessionId) return;
      const ok = await playSingleAudioUrl(url, rate, sessionId);
      if (ok) {
        played = true;
        break;
      }
    }

    if (!played) {
      // Seamless fallback to browser speechSynthesis for remaining text
      if (sessionId === playbackSessionId) {
        speakWithBrowserFallback(chunk, lang, rate, sessionId, onEnd);
      }
      return;
    }
  }

  if (sessionId === playbackSessionId) {
    onEnd?.();
  }
}

function speakWithLang(text: string, lang: 'zh' | 'en' | 'vi', rate?: number, onEnd?: () => void): void {
  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) {
    onEnd?.();
    return;
  }
  stopSpeaking();
  const sessionId = ++playbackSessionId;
  const effectiveRate = rate ?? defaultSpeechRate;

  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
  // If user explicitly picked a custom local voice or chose browser engine or is offline -> use browser TTS
  if (activeEngine === 'browser' || isOffline || Boolean(customVoiceNames[lang])) {
    speakWithBrowserFallback(cleaned, lang, effectiveRate, sessionId, onEnd);
    return;
  }

  void speakWithNeuralAudio(cleaned, lang, effectiveRate, sessionId, onEnd);
}

export function speakChinese(text: string, rate?: number, onEnd?: () => void): void {
  speakWithLang(text, 'zh', rate ?? Math.min(1.05, defaultSpeechRate), onEnd);
}

export function speakEnglish(text: string, rate?: number, onEnd?: () => void): void {
  speakWithLang(text, 'en', rate ?? defaultSpeechRate, onEnd);
}

export function speakVietnamese(text: string, onEnd?: () => void): void {
  speakWithLang(text, 'vi', Math.max(0.95, defaultSpeechRate), onEnd);
}

export function speakTarget(text: string, mode: LangMode, rate?: number, onEnd?: () => void): void {
  if (mode === 'en') speakEnglish(text, rate, onEnd);
  else speakChinese(text, rate, onEnd);
}

export function stopSpeaking(): void {
  playbackSessionId++;
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.src = '';
    } catch {
      // ignore
    }
    currentAudio = null;
  }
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
  rec.lang = lang === 'en' ? activeEnAccent : 'zh-CN';
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  return rec;
}

export function createChineseRecognizer(): BrowserSpeechRecognition | null {
  return createSpeechRecognizer('zh');
}
