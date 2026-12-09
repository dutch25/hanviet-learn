import React, { useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import type { ToneNumber } from '../types/learning';
import { detectSyllableTone, getSpeechStatus, speakChinese, TONE_COLORS } from '../utils/speech';

interface ToneHanziProps {
  hanzi: string;
  tones?: ToneNumber[];
  enabled: boolean;
  className?: string;
}

/** Renders Hanzi characters colored by their corresponding tones (1-5) when enabled */
export const ToneHanzi: React.FC<ToneHanziProps> = ({ hanzi, tones, enabled, className = '' }) => {
  if (!enabled || !tones || tones.length === 0) {
    return <span className={`font-hanzi ${className}`}>{hanzi}</span>;
  }

  let toneIdx = 0;
  return (
    <span className={`font-hanzi ${className}`}>
      {Array.from(hanzi).map((ch, idx) => {
        const isHanzi = /[\u4e00-\u9fff]/.test(ch);
        if (!isHanzi) {
          return <span key={idx}>{ch}</span>;
        }
        const tone = tones[toneIdx] ?? 5;
        toneIdx += 1;
        return (
          <span key={idx} className={TONE_COLORS[tone].text}>
            {ch}
          </span>
        );
      })}
    </span>
  );
};

interface TonePinyinProps {
  pinyin: string;
  enabled: boolean;
  className?: string;
}

/** Renders Pinyin syllables colored by detected tone mark */
export const TonePinyin: React.FC<TonePinyinProps> = ({ pinyin, enabled, className = '' }) => {
  if (!enabled) {
    return <span className={className}>{pinyin}</span>;
  }

  const tokens = pinyin.split(/(\s+)/);
  return (
    <span className={className}>
      {tokens.map((tok, i) => {
        if (/^\s+$/.test(tok)) return <span key={i}>{tok}</span>;
        const tone = detectSyllableTone(tok);
        return (
          <span key={i} className={TONE_COLORS[tone].text}>
            {tok}
          </span>
        );
      })}
    </span>
  );
};

interface SpeakButtonProps {
  text: string;
  rate?: number;
  label?: string;
  ariaLabel?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'subtle' | 'solid' | 'ghost';
  className?: string;
}

const FALLBACK_TTS_MSG = 'Thiết bị chưa bật giọng đọc zh-CN';

export const SpeakButton: React.FC<SpeakButtonProps> = ({
  text,
  rate = 0.85,
  label,
  ariaLabel,
  size = 'md',
  variant = 'subtle',
  className = '',
}) => {
  const [speaking, setSpeaking] = useState(false);
  const [ttsNotice, setTtsNotice] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const showTtsNotice = (message: string) => {
    setTtsNotice(message);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setTtsNotice(null);
      timerRef.current = null;
    }, 3200);
  };

  const speechStatus = getSpeechStatus();
  const hasVoiceReady = speechStatus.supported && speechStatus.hasChineseVoice;
  const fallbackReason = speechStatus.reason ?? FALLBACK_TTS_MSG;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const currentStatus = getSpeechStatus();
    setSpeaking(true);
    const started = speakChinese(text, rate, () => {
      setSpeaking(false);
      const afterStatus = getSpeechStatus();
      if (!afterStatus.supported || !afterStatus.hasChineseVoice) {
        showTtsNotice(afterStatus.reason ?? FALLBACK_TTS_MSG);
      }
    });

    if (!started || !currentStatus.supported || !currentStatus.hasChineseVoice) {
      if (!started) {
        setSpeaking(false);
      }
      showTtsNotice(currentStatus.reason ?? FALLBACK_TTS_MSG);
    }
  };

  const sizeStyles = label
    ? size === 'lg'
      ? 'min-h-[44px] px-4 py-2.5 text-sm gap-2 rounded-xl'
      : 'min-h-[44px] px-3.5 py-2 text-xs gap-1.5 rounded-xl'
    : size === 'lg'
      ? 'min-w-[44px] min-h-[44px] p-2.5 text-sm rounded-full'
      : 'min-w-[44px] min-h-[44px] p-2 text-xs rounded-full';

  const variantStyles =
    variant === 'solid'
      ? 'bg-[#C9372C] dark:bg-[#DC4B40] text-white hover:bg-[#A62920] dark:hover:bg-[#E05C52] shadow-xs'
      : variant === 'ghost'
        ? 'text-[#5C574F] dark:text-[#A8A095] hover:text-[#C9372C] dark:hover:text-[#F87171] hover:bg-[#C9372C]/10 dark:hover:bg-[#F87171]/15'
        : 'bg-[#FDF2F0] dark:bg-[#2A1C1A] text-[#C9372C] dark:text-[#FCA5A5] border border-[#F2C9C4] dark:border-[#5C2B27] hover:bg-[#FCE6E2] dark:hover:bg-[#382320] hover:border-[#C9372C]/50 dark:hover:border-[#F87171]/50';

  const baseTitle = ariaLabel ?? `Nghe phát âm: ${text}`;
  const effectiveTitle = hasVoiceReady ? baseTitle : `${baseTitle} (${fallbackReason})`;

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        title={effectiveTitle}
        aria-label={ariaLabel ?? (label ? `${label}: ${text}` : `Nghe phát âm: ${text}`)}
        className={`inline-flex items-center justify-center shrink-0 font-semibold transition-all cursor-pointer active:scale-95 ${sizeStyles} ${variantStyles} ${
          speaking ? 'ring-2 ring-[#C9372C]/40 dark:ring-[#F87171]/45' : ''
        } ${className}`}
      >
        <Volume2 className={`${size === 'lg' ? 'w-4.5 h-4.5' : 'w-4 h-4'} shrink-0 ${speaking ? 'animate-pulse' : ''}`} />
        {label && <span>{label}</span>}
      </button>
      {ttsNotice && (
        <span
          role="status"
          aria-live="polite"
          className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] lg:bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-2rem)] rounded-xl bg-[#1C1B18] dark:bg-[#F3EFE8] text-[#FBF9F5] dark:text-[#141210] px-3.5 py-2 text-xs font-semibold shadow-lg pointer-events-none text-center"
        >
          {ttsNotice}
        </span>
      )}
    </>
  );
};

export const ToneLegendBar: React.FC = () => (
  <div className="flex flex-wrap items-center gap-2 text-xs">
    <span className="text-[#5C574F] dark:text-[#A8A095] font-medium">Màu thanh điệu:</span>
    {([1, 2, 3, 4, 5] as ToneNumber[]).map((tone) => (
      <span
        key={tone}
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border font-medium ${TONE_COLORS[tone].bg} ${TONE_COLORS[tone].text} ${TONE_COLORS[tone].border}`}
      >
        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: TONE_COLORS[tone].cssVar }} />
        {tone === 5 ? 'Nhẹ' : `Thanh ${tone}`}
      </span>
    ))}
  </div>
);
