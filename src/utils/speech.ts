import type { ToneNumber } from '../types/learning';

let cachedZhVoice: SpeechSynthesisVoice | null = null;
let lastSpeechFailed = false;

export interface SpeechStatus {
  supported: boolean;
  hasChineseVoice: boolean;
  reason?: string;
}

const UNSUPPORTED_TTS_REASON = 'Thiết bị chưa bật giọng đọc zh-CN';

function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (
    typeof window === 'undefined' ||
    !('speechSynthesis' in window) ||
    typeof window.speechSynthesis?.getVoices !== 'function'
  ) {
    return [];
  }
  return window.speechSynthesis.getVoices();
}

function pickChineseVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = getAvailableVoices();
  if (!voices.length) return cachedZhVoice;

  // Prefer high-quality Mandarin mainland voices
  const preferred =
    voices.find((v) => /zh[-_]CN/i.test(v.lang) && /Microsoft|Google|Ting-?Ting|Xiaoxiao|Yunjian/i.test(v.name)) ||
    voices.find((v) => /zh[-_]CN/i.test(v.lang)) ||
    voices.find((v) => /zh/i.test(v.lang));

  cachedZhVoice = preferred ?? null;
  return cachedZhVoice;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    pickChineseVoice();
  };
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function getSpeechStatus(): SpeechStatus {
  if (!isSpeechSupported()) {
    return {
      supported: false,
      hasChineseVoice: false,
      reason: UNSUPPORTED_TTS_REASON,
    };
  }

  const voices = getAvailableVoices();
  const zhVoice = pickChineseVoice();
  const hasChineseVoice = Boolean(zhVoice);

  if (lastSpeechFailed || (voices.length > 0 && !hasChineseVoice) || !hasChineseVoice) {
    return {
      supported: true,
      hasChineseVoice,
      reason: UNSUPPORTED_TTS_REASON,
    };
  }

  return {
    supported: true,
    hasChineseVoice: true,
  };
}

export function speakChinese(text: string, rate = 0.85, onEnd?: () => void): boolean {
  if (!isSpeechSupported()) {
    lastSpeechFailed = true;
    onEnd?.();
    return false;
  }

  if (!text.trim()) {
    onEnd?.();
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = Math.max(0.5, Math.min(1.25, rate));
    utterance.pitch = 1.0;

    const voice = pickChineseVoice();
    if (voice) {
      utterance.voice = voice;
    }

    lastSpeechFailed = false;

    let settled = false;
    let fallbackTimer: number | undefined;
    const settle = () => {
      if (settled) return;
      settled = true;
      if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
      onEnd?.();
    };

    utterance.onend = () => {
      lastSpeechFailed = false;
      settle();
    };
    utterance.onerror = () => {
      lastSpeechFailed = true;
      settle();
    };

    if (onEnd) {
      // Safety fallback for iOS WKWebView where speechSynthesis.onend occasionally stalls
      const estimatedMs = Math.max(2500, Math.round((text.length * 420) / utterance.rate) + 1500);
      fallbackTimer = window.setTimeout(settle, estimatedMs);
    }

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    lastSpeechFailed = true;
    onEnd?.();
    return false;
  }
}

export function stopSpeaking(): void {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}

/** Pleco-inspired intuitive tone color scheme */
export const TONE_COLORS: Record<
  ToneNumber,
  { text: string; bg: string; border: string; hex: string; darkHex: string; cssVar: string; label: string }
> = {
  1: {
    text: 'text-[#C9372C] dark:text-[#F87171]',
    bg: 'bg-[#C9372C]/10 dark:bg-[#F87171]/15',
    border: 'border-[#C9372C]/30 dark:border-[#F87171]/35',
    hex: '#C9372C',
    darkHex: '#F87171',
    cssVar: 'var(--tone-1)',
    label: 'Thanh 1 (Ngang cao)',
  },
  2: {
    text: 'text-[#C4871D] dark:text-[#FBBF24]',
    bg: 'bg-[#C4871D]/12 dark:bg-[#FBBF24]/15',
    border: 'border-[#C4871D]/30 dark:border-[#FBBF24]/35',
    hex: '#C4871D',
    darkHex: '#FBBF24',
    cssVar: 'var(--tone-2)',
    label: 'Thanh 2 (Đi lên)',
  },
  3: {
    text: 'text-[#1D7A67] dark:text-[#34D399]',
    bg: 'bg-[#1D7A67]/10 dark:bg-[#34D399]/15',
    border: 'border-[#1D7A67]/30 dark:border-[#34D399]/35',
    hex: '#1D7A67',
    darkHex: '#34D399',
    cssVar: 'var(--tone-3)',
    label: 'Thanh 3 (Xuống-lên)',
  },
  4: {
    text: 'text-[#2B5EB8] dark:text-[#60A5FA]',
    bg: 'bg-[#2B5EB8]/10 dark:bg-[#60A5FA]/15',
    border: 'border-[#2B5EB8]/30 dark:border-[#60A5FA]/35',
    hex: '#2B5EB8',
    darkHex: '#60A5FA',
    cssVar: 'var(--tone-4)',
    label: 'Thanh 4 (Dứt khoát)',
  },
  5: {
    text: 'text-[#6B655D] dark:text-[#B8B0A4]',
    bg: 'bg-[#6B655D]/10 dark:bg-[#B8B0A4]/15',
    border: 'border-[#6B655D]/25 dark:border-[#B8B0A4]/30',
    hex: '#6B655D',
    darkHex: '#B8B0A4',
    cssVar: 'var(--tone-5)',
    label: 'Thanh nhẹ',
  },
};

const TONE_CHAR_MAP: Record<string, { base: string; tone: ToneNumber }> = {
  ā: { base: 'a', tone: 1 },
  á: { base: 'a', tone: 2 },
  ǎ: { base: 'a', tone: 3 },
  à: { base: 'a', tone: 4 },
  ē: { base: 'e', tone: 1 },
  é: { base: 'e', tone: 2 },
  ě: { base: 'e', tone: 3 },
  è: { base: 'e', tone: 4 },
  ī: { base: 'i', tone: 1 },
  í: { base: 'i', tone: 2 },
  ǐ: { base: 'i', tone: 3 },
  ì: { base: 'i', tone: 4 },
  ō: { base: 'o', tone: 1 },
  ó: { base: 'o', tone: 2 },
  ǒ: { base: 'o', tone: 3 },
  ò: { base: 'o', tone: 4 },
  ū: { base: 'u', tone: 1 },
  ú: { base: 'u', tone: 2 },
  ǔ: { base: 'u', tone: 3 },
  ù: { base: 'u', tone: 4 },
  ǖ: { base: 'v', tone: 1 },
  ǘ: { base: 'v', tone: 2 },
  ǚ: { base: 'v', tone: 3 },
  ǜ: { base: 'v', tone: 4 },
  ü: { base: 'v', tone: 5 },
};

export function detectSyllableTone(syllable: string): ToneNumber {
  for (const ch of syllable.toLowerCase()) {
    if (TONE_CHAR_MAP[ch]) {
      return TONE_CHAR_MAP[ch].tone;
    }
  }
  return 5;
}

export function stripDiacritics(input: string): string {
  return input
    .toLowerCase()
    .split('')
    .map((ch) => TONE_CHAR_MAP[ch]?.base ?? ch)
    .join('')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

export function extractUniqueHanzi(text: string): string[] {
  const matches = text.match(/[\u4e00-\u9fff]/g) ?? [];
  return Array.from(new Set(matches));
}
