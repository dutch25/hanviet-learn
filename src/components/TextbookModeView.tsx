import React, { useState } from 'react';
import { BookOpen, Eye, EyeOff, NotebookPen, Sparkles, Volume2 } from 'lucide-react';
import type { Lesson, VocabItem } from '../types/learning';
import { speakChinese } from '../utils/speech';
import { SpeakButton } from './ToneText';

interface TextbookModeViewProps {
  lesson: Lesson;
  lessonVocab: VocabItem[];
  speechRate: number;
  toneColors: boolean;
  initialShowPinyin: boolean;
  lessonNotes: Record<string, string>;
  onSaveLessonNote?: (noteKey: string, content: string) => void;
  onOpenWritingChar: (char: string) => void;
}

export const TextbookModeView: React.FC<TextbookModeViewProps> = ({
  lesson,
  lessonVocab,
  speechRate,
  initialShowPinyin,
  lessonNotes,
  onSaveLessonNote,
  onOpenWritingChar,
}) => {
  const [showPinyin, setShowPinyin] = useState(initialShowPinyin);
  const [showMeaning, setShowMeaning] = useState(true);
  const [editingLineKey, setEditingLineKey] = useState<string | null>(null);

  const playLineAudio = (audioClipUrl: string | undefined, hanzi: string) => {
    if (audioClipUrl) {
      const audio = new Audio(audioClipUrl);
      audio.play().catch(() => {
        speakChinese(hanzi, speechRate);
      });
      return;
    }
    speakChinese(hanzi, speechRate);
  };

  const lessonSummaryNoteKey = `${lesson.id}:summary`;

  return (
    <div className="space-y-6">
      {/* Textbook Header Controls */}
      <div className="bg-[#FFFDF8] dark:bg-[#1C1A17] border border-[#E6DFD1] dark:border-[#342F29] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#C9372C]/10 text-[#C9372C] dark:text-[#F87171] flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">
              Chế độ Sách Giáo Khoa · Bài {lesson.number}
            </div>
            <div className="text-xs text-[#6B655D] dark:text-[#A39B8F]">
              Nghe từng câu, xem ngữ pháp song song và ghi chú trực tiếp trên trang sách
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPinyin((v) => !v)}
            className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold border border-[#E6DFD1] dark:border-[#342F29] bg-white dark:bg-[#26221D] text-[#3A3731] dark:text-[#E5DFD5] inline-flex items-center gap-1.5 cursor-pointer"
          >
            {showPinyin ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{showPinyin ? 'Ẩn Pinyin' : 'Hiện Pinyin'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowMeaning((v) => !v)}
            className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold border border-[#E6DFD1] dark:border-[#342F29] bg-white dark:bg-[#26221D] text-[#3A3731] dark:text-[#E5DFD5] inline-flex items-center gap-1.5 cursor-pointer"
          >
            {showMeaning ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{showMeaning ? 'Ẩn Nghĩa' : 'Hiện Nghĩa'}</span>
          </button>
        </div>
      </div>

      {/* Main 2-column Textbook Spread */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Vocab Strip + Dialogue Pages */}
        <div className="lg:col-span-7 space-y-5">
          {/* Key Vocabulary Strip */}
          <div className="bg-white dark:bg-[#1C1A17] border border-[#E6DFD1] dark:border-[#342F29] rounded-2xl p-4 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[#B45309] dark:text-[#FBBF24]">
              Từ mới trọng tâm ({lessonVocab.length} từ)
            </div>
            <div className="flex flex-wrap gap-2">
              {lessonVocab.slice(0, 12).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => speakChinese(v.hanzi, speechRate)}
                  onDoubleClick={() => onOpenWritingChar(v.hanzi[0])}
                  className="px-3 py-1.5 rounded-xl bg-[#FAF6EE] dark:bg-[#26221D] border border-[#E6DFD1] dark:border-[#342F29] hover:border-[#C9372C] text-left cursor-pointer transition-colors"
                  title="Bấm để nghe · Bấm đúp để tập viết"
                >
                  <span className="font-hanzi font-bold text-base text-[#1C1B18] dark:text-[#F3EFE8] mr-1.5">
                    {v.hanzi}
                  </span>
                  {showPinyin && (
                    <span className="text-xs font-mono text-[#0F766E] dark:text-[#2DD4BF] mr-1.5">
                      {v.pinyin}
                    </span>
                  )}
                  {showMeaning && (
                    <span className="text-xs text-[#6B655D] dark:text-[#A39B8F]">{v.meaning}</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Dialogue / Text Lines with Inline Audio + Personal Notes */}
          <div className="bg-white dark:bg-[#1C1A17] border border-[#E6DFD1] dark:border-[#342F29] rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[#C9372C] dark:text-[#F87171]">
                Bài khóa & Hội thoại
              </div>
              <button
                type="button"
                onClick={() =>
                  speakChinese(lesson.dialogue.map((d) => d.hanzi).join('。'), speechRate)
                }
                className="min-h-[36px] px-3 py-1 rounded-lg bg-[#C9372C] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#B02E24]"
              >
                <Volume2 className="w-3.5 h-3.5" />
                Nghe cả bài
              </button>
            </div>

            <div className="space-y-3">
              {lesson.dialogue.map((line, idx) => {
                const noteKey = `${lesson.id}:line:${idx}`;
                const savedNote = lessonNotes[noteKey] ?? '';
                const isEditing = editingLineKey === noteKey;

                return (
                  <div
                    key={noteKey}
                    className="p-3.5 rounded-xl bg-[#FAF6EE]/70 dark:bg-[#24201B] border border-[#EAE3D5] dark:border-[#342F29] space-y-2"
                  >
                    {line.imageUrl && (
                      <div className="rounded-xl overflow-hidden border border-[#E6DFD1] dark:border-[#342F29] bg-white dark:bg-[#1C1A17]">
                        <img
                          src={line.imageUrl}
                          alt={line.illustrationCaption ?? line.hanzi}
                          className="w-full max-h-48 object-contain"
                          loading="lazy"
                        />
                        {line.illustrationCaption && (
                          <div className="px-3 py-1.5 text-[11px] text-[#6B655D] dark:text-[#A39B8F]">
                            {line.illustrationCaption}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 flex-1">
                        <div className="text-[11px] font-bold text-[#8A8175] dark:text-[#A39B8F]">
                          {line.speaker} · {line.role}
                        </div>
                        <div className="text-xl font-bold font-hanzi text-[#1C1B18] dark:text-[#F3EFE8] leading-snug">
                          {line.hanzi}
                        </div>
                        {showPinyin && (
                          <div className="text-sm font-mono text-[#0F766E] dark:text-[#2DD4BF]">
                            {line.pinyin}
                          </div>
                        )}
                        {showMeaning && (
                          <div className="text-sm text-[#4A453E] dark:text-[#D1C9BE]">{line.meaning}</div>
                        )}
                      </div>

                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => playLineAudio(line.audioClipUrl, line.hanzi)}
                          aria-label={`Nghe câu: ${line.hanzi}`}
                          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E6DFD1] dark:border-[#342F29] text-[#C9372C] dark:text-[#F87171] hover:border-[#C9372C] cursor-pointer"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                        {onSaveLessonNote && (
                          <button
                            type="button"
                            onClick={() => setEditingLineKey(isEditing ? null : noteKey)}
                            className={`min-h-[36px] px-2.5 py-1 rounded-lg text-[11px] font-semibold border inline-flex items-center gap-1 cursor-pointer ${
                              savedNote
                                ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300'
                                : 'bg-white dark:bg-[#1C1A17] border-[#E6DFD1] dark:border-[#342F29] text-[#6B655D] dark:text-[#A39B8F]'
                            }`}
                          >
                            <NotebookPen className="w-3 h-3" />
                            <span>{savedNote ? 'Sửa note' : 'Ghi chú'}</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {savedNote && !isEditing && (
                      <div className="text-xs bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/50 rounded-lg px-3 py-2 text-amber-900 dark:text-amber-200">
                        📝 {savedNote}
                      </div>
                    )}

                    {isEditing && onSaveLessonNote && (
                      <div className="pt-1 space-y-2">
                        <textarea
                          rows={2}
                          defaultValue={savedNote}
                          placeholder="Ghi chú cách đọc, ngữ pháp hoặc mẹo nhớ cho câu này..."
                          onBlur={(e) => onSaveLessonNote(noteKey, e.target.value)}
                          className="w-full rounded-xl border border-[#D9CFC0] dark:border-[#3E3830] bg-white dark:bg-[#1C1A17] px-3 py-2 text-sm text-[#1C1B18] dark:text-[#F3EFE8] focus:outline-none focus:ring-2 focus:ring-[#C9372C]/40"
                        />
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => setEditingLineKey(null)}
                            className="px-3 py-1 rounded-lg bg-[#1C1B18] dark:bg-[#F3EFE8] text-white dark:text-[#1C1B18] text-xs font-bold cursor-pointer"
                          >
                            Xong
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Grammar & Personal Lesson Summary Note */}
        <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-20">
          <div className="bg-white dark:bg-[#1C1A17] border border-[#E6DFD1] dark:border-[#342F29] rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1D7A67] dark:text-[#34D399]">
              <Sparkles className="w-4 h-4" />
              <span>Ngữ pháp trọng tâm ({lesson.grammar.length} điểm)</span>
            </div>
            <div className="space-y-3">
              {lesson.grammar.map((g) => (
                <div
                  key={g.id}
                  className="p-3.5 rounded-xl bg-[#FAF6EE] dark:bg-[#24201B] border border-[#EAE3D5] dark:border-[#342F29] space-y-1.5"
                >
                  <div className="text-sm font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">{g.title}</div>
                  <p className="text-xs text-[#4A453E] dark:text-[#D1C9BE] leading-relaxed">{g.explanation}</p>
                  {g.examples[0] && (
                    <div className="pt-1.5 border-t border-[#E6DFD1] dark:border-[#342F29] flex items-center justify-between gap-2">
                      <div className="text-xs">
                        <span className="font-hanzi font-bold text-[#1C1B18] dark:text-[#F3EFE8] mr-1.5">
                          {g.examples[0].hanzi}
                        </span>
                        <span className="text-[#6B655D] dark:text-[#A39B8F]">{g.examples[0].meaning}</span>
                      </div>
                      <SpeakButton text={g.examples[0].hanzi} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {onSaveLessonNote && (
            <div className="bg-white dark:bg-[#1C1A17] border border-[#E6DFD1] dark:border-[#342F29] rounded-2xl p-4 sm:p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B45309] dark:text-[#FBBF24]">
                <NotebookPen className="w-4 h-4" />
                <span>Sổ tay ghi chú Bài {lesson.number}</span>
              </div>
              <textarea
                rows={4}
                defaultValue={lessonNotes[lessonSummaryNoteKey] ?? ''}
                placeholder="Ghi chú tổng hợp kiến thức, từ hay quên hoặc câu hỏi riêng của bạn cho bài này..."
                onBlur={(e) => onSaveLessonNote(lessonSummaryNoteKey, e.target.value)}
                className="w-full rounded-xl border border-[#D9CFC0] dark:border-[#3E3830] bg-[#FAF6EE]/60 dark:bg-[#24201B] px-3 py-2.5 text-sm text-[#1C1B18] dark:text-[#F3EFE8] focus:outline-none focus:ring-2 focus:ring-[#C9372C]/40"
              />
              <p className="text-[11px] text-[#7A7368] dark:text-[#9D9589]">
                Tự động lưu trên máy và đi kèm file JSON Backup.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
