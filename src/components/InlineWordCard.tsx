import React from 'react';
import { PenTool, Sparkles, X } from 'lucide-react';
import { getVietnameseReading } from '../utils/vietnameseReading';
import { lookupVocabOrRelated } from '../utils/wordLookup';
import { ClickableHanziText } from './ClickableHanziText';
import { SpeakButton } from './ToneText';

interface InlineWordCardProps {
  tokenText: string;
  speechRate: number;
  onClose: () => void;
  onOpenWritingChar?: (char: string) => void;
  onSelectToken?: (tokenText: string) => void;
}

export const InlineWordCard: React.FC<InlineWordCardProps> = ({
  tokenText,
  speechRate,
  onClose,
  onOpenWritingChar,
  onSelectToken,
}) => {
  const { exact, related } = lookupVocabOrRelated(tokenText);
  const firstChar = Array.from(tokenText)[0] ?? tokenText;

  return (
    <div
      data-testid="inline-word-lookup"
      className="mt-2.5 rounded-2xl border border-[#C9372C]/35 dark:border-[#F87171]/35 bg-white dark:bg-[#1C1A17] p-3.5 sm:p-4 shadow-sm space-y-2.5 animate-page-enter"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="font-hanzi text-2xl font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
              {exact ? exact.hanzi : tokenText}
            </span>
            {exact && (
              <span className="text-sm font-mono font-bold text-[#0F766E] dark:text-[#2DD4BF]">
                {exact.pinyin}
              </span>
            )}
            {exact && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#E6F4F1] dark:bg-[#132E27] text-[#146353] dark:text-[#6EE7B7]">
                Âm đọc gần đúng: {getVietnameseReading(exact.pinyin, exact.id)}
              </span>
            )}
            {exact?.hanViet && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#FEF3C7] dark:bg-[#3A2C12] text-[#92400E] dark:text-[#FBBF24]">
                Hán-Việt: {exact.hanViet}
              </span>
            )}
          </div>
          <p className="text-sm font-bold text-[#C9372C] dark:text-[#F87171] mt-0.5">
            {exact ? exact.meaning : 'Chữ Hán (xem từ ghép liên quan bên dưới)'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <SpeakButton text={exact ? exact.hanzi : tokenText} rate={speechRate} size="sm" />
          {onOpenWritingChar && (
            <button
              type="button"
              onClick={() => onOpenWritingChar(firstChar)}
              title={`Tập viết "${firstChar}"`}
              aria-label={`Tập viết ${firstChar}`}
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl bg-[#FAF6EE] dark:bg-[#26221D] border border-[#E5DDD0] dark:border-[#342F29] text-[#2B5EB8] dark:text-[#60A5FA] hover:border-[#2B5EB8] cursor-pointer"
            >
              <PenTool className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng tra từ"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl bg-[#F4EFE6] dark:bg-[#26221D] text-[#5C574F] dark:text-[#A8A095] hover:text-[#1C1B18] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {exact?.mnemonic && (
        <p className="text-xs text-[#5C574F] dark:text-[#B8B0A4] bg-[#FAF6EE] dark:bg-[#25221E] px-3 py-2 rounded-xl">
          💡 {exact.mnemonic}
        </p>
      )}

      {exact?.example && (
        <div className="rounded-xl bg-[#FAF6EE]/80 dark:bg-[#25221E] border border-[#EAE3D5] dark:border-[#342F29] p-2.5 flex items-center justify-between gap-2">
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-1 text-[11px] font-bold text-[#1D7A67] dark:text-[#34D399]">
              <Sparkles className="w-3 h-3 shrink-0" />
              <span>Ví dụ ứng dụng</span>
            </div>
            <div className="font-hanzi text-sm font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
              {onSelectToken ? (
                <ClickableHanziText
                  text={exact.example.hanzi}
                  activeToken={tokenText}
                  speechRate={speechRate}
                  onSelectToken={onSelectToken}
                />
              ) : (
                exact.example.hanzi
              )}
            </div>
            <div className="text-xs font-mono text-[#5C574F] dark:text-[#A8A095]">
              {exact.example.pinyin}
            </div>
            <div className="text-xs text-[#3A3731] dark:text-[#D5CEC3]">
              {exact.example.meaning}
            </div>
          </div>
          <SpeakButton text={exact.example.hanzi} rate={speechRate} size="sm" />
        </div>
      )}

      {related.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] font-semibold text-[#6E675C] dark:text-[#A8A095]">
            Từ ghép hay gặp:
          </span>
          {related.map((r) => (
            <span
              key={r.id}
              role={onSelectToken ? 'button' : undefined}
              tabIndex={onSelectToken ? 0 : undefined}
              onClick={() => onSelectToken?.(r.hanzi)}
              onKeyDown={(e) => {
                if (onSelectToken && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  onSelectToken(r.hanzi);
                }
              }}
              className={`px-2 py-0.5 rounded-lg bg-[#F4EFE6] dark:bg-[#26221D] text-xs text-[#1C1B18] dark:text-[#F3EFE8] ${
                onSelectToken ? 'hover:bg-[#C9372C]/15 cursor-pointer transition-colors' : ''
              }`}
            >
              <strong className="font-hanzi">{r.hanzi}</strong>{' '}
              <span className="text-[#6E675C] dark:text-[#A8A095]">({r.meaning})</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
