import React from 'react';
import { speakChinese } from '../utils/speech';
import { segmentSentenceTokens } from '../utils/wordLookup';

interface ClickableHanziTextProps {
  text: string;
  activeToken?: string | null;
  speechRate: number;
  onSelectToken: (tokenText: string) => void;
  className?: string;
}

export const ClickableHanziText: React.FC<ClickableHanziTextProps> = ({
  text,
  activeToken,
  speechRate,
  onSelectToken,
  className = '',
}) => {
  const tokens = segmentSentenceTokens(text);

  return (
    <span className={`inline-flex flex-wrap items-center gap-0.5 ${className}`}>
      {tokens.map((tok, idx) =>
        tok.isHanzi ? (
          <span
            key={`${idx}-${tok.text}`}
            role="button"
            tabIndex={0}
            onClick={(e) => {
              e.stopPropagation();
              speakChinese(tok.text, speechRate);
              onSelectToken(tok.text);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                speakChinese(tok.text, speechRate);
                onSelectToken(tok.text);
              }
            }}
            title={`Bấm để tra "${tok.text}"`}
            className={`inline-block px-0.5 py-0.5 rounded-lg transition-colors cursor-pointer ${
              activeToken === tok.text
                ? 'bg-[#C9372C]/15 text-[#C9372C] dark:text-[#FCA5A5] underline decoration-2 underline-offset-4'
                : 'hover:bg-[#EFE9DD] dark:hover:bg-[#2F2A24] hover:text-[#C9372C] dark:hover:text-[#FCA5A5]'
            }`}
          >
            {tok.text}
          </span>
        ) : (
          <span key={`${idx}-${tok.text}`}>{tok.text}</span>
        ),
      )}
    </span>
  );
};
