import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import type { ToneNumber } from '../types/learning';
import { detectSyllableTone, speakChinese, TONE_COLORS } from '../utils/speech';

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
  size?: 'sm' | 'md' | 'lg';
  variant?: 'subtle' | 'solid' | 'ghost';
  className?: string;
}

export const SpeakButton: React.FC<SpeakButtonProps> = ({
  text,
  rate = 0.85,
  label,
  size = 'md',
  variant = 'subtle',
  className = '',
}) => {
  const [speaking, setSpeaking] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSpeaking(true);
    speakChinese(text, rate, () => setSpeaking(false));
  };

  const sizeStyles =
    size === 'sm'
      ? 'px-2 py-1 text-xs gap-1'
      : size === 'lg'
        ? 'px-4 py-2.5 text-sm gap-2'
        : 'px-2.5 py-1.5 text-xs gap-1.5';

  const variantStyles =
    variant === 'solid'
      ? 'bg-[#C9372C] dark:bg-[#DC4B40] text-white hover:bg-[#A62920] dark:hover:bg-[#E05C52] shadow-xs'
      : variant === 'ghost'
        ? 'text-[#5C574F] dark:text-[#B8B0A4] hover:text-[#C9372C] dark:hover:text-[#F87171] hover:bg-[#C9372C]/8 dark:hover:bg-[#F87171]/12'
        : 'bg-[#F4EFE6] dark:bg-[#26221D] text-[#1C1B18] dark:text-[#F3EFE8] border border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/40 dark:hover:border-[#F87171]/45 hover:text-[#C9372C] dark:hover:text-[#F87171]';

  return (
    <button
      type="button"
      onClick={handleClick}
      title={`Nghe phát âm: ${text}`}
      className={`inline-flex items-center justify-center rounded-lg font-medium transition-all cursor-pointer active:scale-95 ${sizeStyles} ${variantStyles} ${
        speaking ? 'ring-2 ring-[#C9372C]/35 dark:ring-[#F87171]/45 text-[#C9372C] dark:text-[#F87171]' : ''
      } ${className}`}
    >
      <Volume2 className={`${size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} ${speaking ? 'animate-pulse' : ''}`} />
      {label && <span>{label}</span>}
    </button>
  );
};

export const ToneLegendBar: React.FC = () => (
  <div className="flex flex-wrap items-center gap-2 text-xs">
    <span className="text-[#5C574F] dark:text-[#B8B0A4] font-medium">Màu thanh điệu:</span>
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
