import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, PenTool, Sparkles, Volume2 } from 'lucide-react';
import type { Lesson, VocabItem } from '../types/learning';
import { playFeedbackSound } from '../utils/soundFeedback';
import { speakChinese } from '../utils/speech';

interface TextbookModeViewProps {
  lesson: Lesson;
  lessonVocab: VocabItem[];
  speechRate: number;
  toneColors?: boolean;
  initialShowPinyin: boolean;
  lessonNotes: Record<string, string>;
  onSaveLessonNote?: (noteKey: string, content: string) => void;
  onOpenWritingChar: (char: string) => void;
}

type StepItem =
  | { kind: 'vocab'; vocab: VocabItem }
  | { kind: 'dialogue'; hanzi: string; pinyin: string; meaning: string; speaker: string }
  | { kind: 'grammar'; title: string; explanation: string; example?: { hanzi: string; meaning: string } };

export const TextbookModeView: React.FC<TextbookModeViewProps> = ({
  lesson,
  lessonVocab,
  speechRate,
  onOpenWritingChar,
}) => {
  const steps = useMemo<StepItem[]>(() => {
    const items: StepItem[] = [];
    lessonVocab.forEach((v) => items.push({ kind: 'vocab', vocab: v }));
    lesson.dialogue.forEach((d) =>
      items.push({
        kind: 'dialogue',
        hanzi: d.hanzi,
        pinyin: d.pinyin,
        meaning: d.meaning,
        speaker: d.speaker,
      }),
    );
    lesson.grammar.forEach((g) =>
      items.push({
        kind: 'grammar',
        title: g.title,
        explanation: g.explanation,
        example: g.examples[0] ? { hanzi: g.examples[0].hanzi, meaning: g.examples[0].meaning } : undefined,
      }),
    );
    return items;
  }, [lesson, lessonVocab]);

  const [stepIdx, setStepIdx] = useState(0);
  const current = steps[stepIdx];
  const progressPct = steps.length > 0 ? Math.round(((stepIdx + 1) / steps.length) * 100) : 100;

  if (!current) {
    return (
      <div className="p-8 text-center rounded-2xl bg-white dark:bg-[#1C1A17] border border-[#E6DFD1] dark:border-[#342F29]">
        Bài học chưa có nội dung từng bước.
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto space-y-5">
      {/* Duolingo-style Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-bold text-[#6B655D] dark:text-[#A39B8F]">
          <span>
            Bài {lesson.number} · Bước {stepIdx + 1} / {steps.length}
          </span>
          <span className="text-[#1D7A67] dark:text-[#34D399]">{progressPct}%</span>
        </div>
        <div className="h-3 w-full rounded-full bg-[#EFE9DD] dark:bg-[#26221D] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#1D7A67] dark:bg-[#34D399] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Focused Step Card */}
      <div
        key={stepIdx}
        className="animate-page-enter bg-white dark:bg-[#1C1A17] border border-[#E6DFD1] dark:border-[#342F29] rounded-3xl p-6 sm:p-8 shadow-sm space-y-5 min-h-[280px] flex flex-col justify-between"
      >
        {current.kind === 'vocab' && (
          <div className="space-y-4 text-center">
            <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#C9372C]/10 text-[#C9372C] dark:text-[#F87171]">
              Từ mới
            </span>
            <div className="text-5xl sm:text-6xl font-bold font-hanzi text-[#1C1B18] dark:text-[#F3EFE8]">
              {current.vocab.hanzi}
            </div>
            <div className="text-lg font-mono font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
              {current.vocab.pinyin}
            </div>
            <div className="text-xl font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
              {current.vocab.meaning}
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => speakChinese(current.vocab.hanzi, speechRate)}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#C9372C] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                Nghe phát âm
              </button>
              <button
                type="button"
                onClick={() => onOpenWritingChar(current.vocab.hanzi[0])}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#FAF6EE] dark:bg-[#26221D] border border-[#E6DFD1] dark:border-[#342F29] text-sm font-bold text-[#3A3731] dark:text-[#E5DFD5] inline-flex items-center gap-2 cursor-pointer"
              >
                <PenTool className="w-4 h-4" />
                Tập viết
              </button>
            </div>
          </div>
        )}

        {current.kind === 'dialogue' && (
          <div className="space-y-4">
            <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#2B5EB8]/10 text-[#2B5EB8] dark:text-[#60A5FA]">
              Câu giao tiếp · {current.speaker}
            </span>
            <div className="text-2xl sm:text-3xl font-bold font-hanzi text-[#1C1B18] dark:text-[#F3EFE8] leading-snug">
              {current.hanzi}
            </div>
            <div className="text-base font-mono text-[#0F766E] dark:text-[#2DD4BF]">{current.pinyin}</div>
            <div className="text-base text-[#4A453E] dark:text-[#D1C9BE]">{current.meaning}</div>
            <button
              type="button"
              onClick={() => speakChinese(current.hanzi, speechRate)}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#C9372C] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              Nghe cả câu
            </button>
          </div>
        )}

        {current.kind === 'grammar' && (
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#1D7A67]/10 text-[#1D7A67] dark:text-[#34D399]">
              <Sparkles className="w-3.5 h-3.5" />
              Ngữ pháp trọng tâm
            </span>
            <div className="text-xl font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">{current.title}</div>
            <p className="text-sm text-[#4A453E] dark:text-[#D1C9BE] leading-relaxed">{current.explanation}</p>
            {current.example && (
              <div className="p-3.5 rounded-xl bg-[#FAF6EE] dark:bg-[#26221D] border border-[#E6DFD1] dark:border-[#342F29] flex items-center justify-between gap-2">
                <div>
                  <div className="font-hanzi font-bold text-base text-[#1C1B18] dark:text-[#F3EFE8]">
                    {current.example.hanzi}
                  </div>
                  <div className="text-xs text-[#6B655D] dark:text-[#A39B8F]">{current.example.meaning}</div>
                </div>
                <button
                  type="button"
                  onClick={() => speakChinese(current.example!.hanzi, speechRate)}
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E6DFD1] dark:border-[#342F29] text-[#C9372C] cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Step Navigation */}
        <div className="pt-4 border-t border-[#EAE3D5] dark:border-[#342F29] flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E6DFD1] dark:border-[#342F29] text-sm font-bold text-[#5C574F] dark:text-[#B8B0A4] disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Trước
          </button>

          {stepIdx < steps.length - 1 ? (
            <button
              type="button"
              onClick={() => {
                playFeedbackSound('tap');
                setStepIdx((i) => Math.min(steps.length - 1, i + 1));
              }}
              className="btn-3d min-h-[46px] px-6 py-2.5 rounded-2xl bg-[#1D7A67] border-[#135648] text-white text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer hover:opacity-95"
            >
              Tiếp tục
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => playFeedbackSound('complete')}
              className="animate-pop inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-sm font-extrabold text-[#1D7A67] dark:text-[#34D399] cursor-pointer"
            >
              <CheckCircle2 className="w-5 h-5" />
              Hoàn thành lộ trình!
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
