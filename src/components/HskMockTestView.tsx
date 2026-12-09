import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  GraduationCap,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { HSK_MOCK_EXAMS, type HskMockExam } from '../data/hskTestData';
import type { HskMockTestViewProps } from '../types/navigation';
import { playFeedbackSound } from '../utils/soundFeedback';
import { BackBar } from './BackBar';
import { SpeakButton } from './ToneText';

export const HskMockTestView: React.FC<HskMockTestViewProps> = ({
  progress,
  onRecordHskScore,
  backAction,
  onLogMistake,
}) => {
  const [activeExam, setActiveExam] = useState<HskMockExam | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

  const handleSubmit = useCallback(() => {
    if (!activeExam || submitted) return;
    const correctCount = activeExam.questions.filter((q) => answers[q.id] === q.correctIndex).length;
    const percent = Math.round((correctCount / activeExam.questions.length) * 100);
    if (onLogMistake) {
      for (const q of activeExam.questions) {
        if (answers[q.id] !== q.correctIndex) {
          onLogMistake({
            kind: 'quiz',
            key: q.id,
            ...(q.hanziDisplay || q.audioText ? { hanzi: q.hanziDisplay ?? q.audioText } : {}),
            ...(q.pinyinDisplay ? { pinyin: q.pinyinDisplay } : {}),
            prompt: q.prompt,
            correctAnswer: q.options[q.correctIndex] ?? '',
          });
        }
      }
    }
    setSubmitted(true);
    setShowExitConfirm(false);
    setShowSubmitConfirm(false);
    playFeedbackSound(percent >= activeExam.passPercent ? 'correct' : 'wrong');
    onRecordHskScore(activeExam.level, percent);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeExam, answers, onLogMistake, onRecordHskScore, submitted]);

  useEffect(() => {
    if (!activeExam || submitted) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeExam, submitted]);

  // Auto-submit when countdown hits 00:00
  useEffect(() => {
    if (!activeExam || submitted || secondsLeft !== 0) return;
    const timeoutId = window.setTimeout(() => {
      handleSubmit();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [activeExam, secondsLeft, submitted, handleSubmit]);

  useEffect(() => {
    if ((!showExitConfirm && !showSubmitConfirm) || submitted) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowExitConfirm(false);
        setShowSubmitConfirm(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [showExitConfirm, showSubmitConfirm, submitted]);

  const startExam = (exam: HskMockExam) => {
    setActiveExam(exam);
    setAnswers({});
    setSubmitted(false);
    setShowExitConfirm(false);
    setShowSubmitConfirm(false);
    setSecondsLeft(exam.durationMinutes * 60);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const formatTime = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  if (!activeExam) {
    return (
      <div className="space-y-6">
        {backAction && (
          <BackBar
            label={backAction.label}
            contextTag={backAction.sublabel}
            onBack={backAction.onBack}
          />
        )}

        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#C9372C] dark:text-[#F87171]">
            Đánh giá năng lực chuẩn HSK
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1C1B18] dark:text-[#F3EFE8] mt-1">
            Phòng Luyện Thi Thử HSK 1 – HSK 3
          </h2>
          <p className="text-sm sm:text-base text-[#5C574F] dark:text-[#B8B0A4] mt-1">
            Thi thử đủ 3 kỹ năng Nghe hiểu · Đọc hiểu · Ngữ pháp có đồng hồ bấm giờ và chấm điểm giải thích chi tiết.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {HSK_MOCK_EXAMS.map((exam) => {
            const bestScore = progress.hskBestScores[exam.level];
            return (
              <div
                key={exam.level}
                className="bg-white dark:bg-[#1C1A17] rounded-3xl border border-[#EAE3D5] dark:border-[#342F29] p-6 shadow-2xs flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-[#C9372C]/10 dark:bg-[#F87171]/15 text-[#C9372C] dark:text-[#F87171]">
                      {exam.level}
                    </span>
                    {bestScore !== undefined && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1D7A67] dark:text-[#34D399]">
                        <Award className="w-4 h-4" /> Cao nhất: {bestScore}%
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-extrabold text-[#1C1B18] dark:text-[#F3EFE8]">{exam.title}</h3>
                  <p className="text-sm text-[#5C574F] dark:text-[#B8B0A4] leading-relaxed">{exam.description}</p>

                  <div className="flex items-center gap-3 text-xs font-semibold text-[#7A7368] dark:text-[#9D9589] pt-1">
                    <span>📝 {exam.questions.length} câu hỏi</span>
                    <span>⏱ {exam.durationMinutes} phút</span>
                    <span>🎯 Đạt: {exam.passPercent}%</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => startExam(exam)}
                  className="w-full min-h-[44px] py-3 rounded-xl bg-[#C9372C] hover:bg-[#A62920] dark:bg-[#DC4B40] dark:hover:bg-[#E05C52] text-white text-sm font-bold shadow-xs transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>Bắt đầu thi thử</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const totalQ = activeExam.questions.length;
  const answeredCount = activeExam.questions.filter((q) => answers[q.id] !== undefined).length;
  const correctCount = activeExam.questions.filter((q) => answers[q.id] === q.correctIndex).length;
  const percentScore = Math.round((correctCount / totalQ) * 100);
  const passed = percentScore >= activeExam.passPercent;

  const handleRequestExit = () => {
    if (!submitted && answeredCount >= 1) {
      setShowExitConfirm(true);
      return;
    }
    setActiveExam(null);
    setShowExitConfirm(false);
  };

  const handleConfirmExit = () => {
    setActiveExam(null);
    setShowExitConfirm(false);
    setShowSubmitConfirm(false);
  };

  const handleRequestSubmit = () => {
    if (!activeExam || submitted) return;
    if (answeredCount < totalQ) {
      setShowSubmitConfirm(true);
      return;
    }
    handleSubmit();
  };

  return (
    <div className="space-y-6">
      {/* Sticky Top Exam Bar */}
      <div className="sticky top-[env(safe-area-inset-top)] z-20 -mx-4 sm:-mx-6 px-4 sm:px-6 py-2.5 bg-[#FBF9F5]/95 dark:bg-[#141210]/95 backdrop-blur-md border-b border-[#EAE3D5] dark:border-[#342F29] flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={handleRequestExit}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E5DDD0] dark:border-[#342F29] hover:border-[#C9372C]/50 dark:hover:border-[#F87171]/50 text-xs sm:text-sm font-bold text-[#1C1B18] dark:text-[#F3EFE8] shadow-2xs cursor-pointer transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4 shrink-0 text-[#C9372C] dark:text-[#F87171]" />
            <span>Thoát đề</span>
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold text-[#C9372C] dark:text-[#F87171]">
                {activeExam.level}
              </span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#EFE9DD] dark:bg-[#26221D] text-[#5C574F] dark:text-[#B8B0A4]">
                {answeredCount}/{totalQ} câu
              </span>
            </div>
            <h3 className="text-xs sm:text-sm font-extrabold text-[#1C1B18] dark:text-[#F3EFE8] truncate">
              {activeExam.title}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!submitted && (
            <div
              data-testid="hsk-countdown-timer"
              className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border font-mono text-sm font-bold transition-colors ${
                secondsLeft <= 60
                  ? 'bg-[#FDECEC] dark:bg-[#331817] border-[#F5C2BE] dark:border-[#6E2823] text-[#C9372C] dark:text-[#FCA5A5] animate-pulse'
                  : 'bg-[#FEF9EC] dark:bg-[#2E2513] border-[#F5DFA6] dark:border-[#6B501B] text-[#9A630E] dark:text-[#FDE68A]'
              }`}
            >
              <Clock className="w-4 h-4 shrink-0" />
              <span>{formatTime(secondsLeft)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Exit Confirmation Modal Overlay */}
      {showExitConfirm && !submitted && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={() => setShowExitConfirm(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="hsk-exit-confirm-title"
            aria-describedby="hsk-exit-confirm-desc"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-[#FEF9EC] dark:bg-[#2E2513] border-2 border-[#F3D89B] dark:border-[#856220] p-5 sm:p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[#B45309] dark:text-[#FBBF24] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4
                  id="hsk-exit-confirm-title"
                  className="text-base font-extrabold text-[#1C1B18] dark:text-[#FDE68A]"
                >
                  Bạn muốn thoát bài thi thử?
                </h4>
                <p
                  id="hsk-exit-confirm-desc"
                  className="text-xs sm:text-sm text-[#5C4312] dark:text-[#FDE68A]/90 leading-relaxed"
                >
                  Bạn đã trả lời <strong>{answeredCount}/{totalQ}</strong> câu và chưa nộp bài. Thoát đề sẽ không lưu kết quả hiện tại.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowExitConfirm(false)}
                className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E5DDD0] dark:border-[#342F29] text-xs font-bold text-[#1C1B18] dark:text-[#F3EFE8] hover:border-[#1D7A67] cursor-pointer transition-colors"
              >
                Tiếp tục làm bài
              </button>
              <button
                type="button"
                onClick={handleConfirmExit}
                className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl bg-[#C9372C] dark:bg-[#DC4B40] hover:bg-[#A62920] text-white text-xs font-bold cursor-pointer transition-colors"
              >
                Xác nhận thoát
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Incomplete Submit Confirmation Modal Overlay (UX-11b) */}
      {showSubmitConfirm && !submitted && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={() => setShowSubmitConfirm(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="hsk-submit-confirm-title"
            aria-describedby="hsk-submit-confirm-desc"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-[#FEF9EC] dark:bg-[#2E2513] border-2 border-[#F3D89B] dark:border-[#856220] p-5 sm:p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[#B45309] dark:text-[#FBBF24] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4
                  id="hsk-submit-confirm-title"
                  className="text-base font-extrabold text-[#1C1B18] dark:text-[#FDE68A]"
                >
                  Bạn vẫn còn câu chưa trả lời!
                </h4>
                <p
                  id="hsk-submit-confirm-desc"
                  className="text-xs sm:text-sm text-[#5C4312] dark:text-[#FDE68A]/90 leading-relaxed"
                >
                  Bạn mới hoàn thành <strong>{answeredCount}/{totalQ}</strong> câu (còn{' '}
                  <strong>{totalQ - answeredCount}</strong> câu bỏ trống). Bạn chắc chắn muốn nộp bài ngay?
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowSubmitConfirm(false)}
                className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl bg-white dark:bg-[#1C1A17] border border-[#E5DDD0] dark:border-[#342F29] text-xs font-bold text-[#1C1B18] dark:text-[#F3EFE8] hover:border-[#1D7A67] cursor-pointer transition-colors"
              >
                Tiếp tục làm bài
              </button>
              <button
                type="button"
                data-testid="hsk-confirm-submit-btn"
                onClick={handleSubmit}
                className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl bg-[#1D7A67] hover:bg-[#156252] dark:bg-[#10B981] dark:text-[#08241C] text-white text-xs font-bold cursor-pointer transition-colors"
              >
                Xác nhận nộp bài
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Result Banner */}
      {submitted && (
        <div
          className={`rounded-3xl border p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            passed
              ? 'bg-[#E6F4F1] dark:bg-[#132E27] border-[#B4DFD5] dark:border-[#245E4F] text-[#146353] dark:text-[#6EE7B7]'
              : 'bg-[#FDECEC] dark:bg-[#331817] border-[#F5C2BE] dark:border-[#6E2823] text-[#B42318] dark:text-[#FCA5A5]'
          }`}
        >
          <div className="space-y-1">
            <div className="text-xs font-bold uppercase tracking-wider">
              {passed ? '🎉 Chúc mừng bạn đã ĐẠT!' : '💪 Cần ôn thêm chút nữa nhé!'}
            </div>
            <div className="text-2xl font-extrabold">
              Kết quả: {correctCount}/{totalQ} câu đúng ({percentScore}%)
            </div>
            <p className="text-xs sm:text-sm opacity-90">
              Bạn nhận được +{passed ? 40 : 15} XP. Xem giải thích chi tiết từng câu bên dưới.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setActiveExam(null)}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl bg-white dark:bg-[#1C1A17] text-[#1C1B18] dark:text-[#F3EFE8] text-xs font-bold shadow-xs cursor-pointer"
            >
              ← Về danh sách đề
            </button>
            <button
              type="button"
              onClick={() => startExam(activeExam)}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-white/90 dark:bg-[#25221E] text-[#1C1B18] dark:text-[#F3EFE8] text-xs font-bold shadow-xs cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> Làm lại đề này
            </button>
          </div>
        </div>
      )}

      {/* Questions List */}
      <div className="space-y-4">
        {activeExam.questions.map((q, idx) => {
          const picked = answers[q.id];
          return (
            <div
              key={q.id}
              className="bg-white dark:bg-[#1C1A17] rounded-2xl border border-[#EAE3D5] dark:border-[#342F29] p-5 space-y-3.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#F4EFE6] dark:bg-[#26221D] text-[#5C574F] dark:text-[#B8B0A4]">
                    Câu {idx + 1} · {q.section}
                  </span>
                  <h4 className="font-bold text-base text-[#1C1B18] dark:text-[#F3EFE8] mt-2">{q.prompt}</h4>
                </div>
                {q.audioText && (
                  <SpeakButton
                    text={q.audioText}
                    rate={progress.preferences.speechRate}
                    label="Nghe"
                    size="md"
                    variant="solid"
                  />
                )}
              </div>

              {q.hanziDisplay && (
                <div className="rounded-xl bg-[#FBF9F5] dark:bg-[#25221E] border border-[#EAE3D5] dark:border-[#342F29] p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-hanzi text-xl font-bold text-[#1C1B18] dark:text-[#F3EFE8]">
                      {q.hanziDisplay}
                    </div>
                    {progress.preferences.showPinyin && q.pinyinDisplay && (
                      <div className="font-mono text-xs text-[#6B655D] dark:text-[#B8B0A4] mt-0.5">
                        {q.pinyinDisplay}
                      </div>
                    )}
                  </div>
                  <SpeakButton text={q.hanziDisplay} rate={progress.preferences.speechRate} size="sm" />
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-2.5">
                {q.options.map((opt, optIdx) => {
                  const isSelected = picked === optIdx;
                  const isCorrect = optIdx === q.correctIndex;
                  let cls =
                    'bg-[#FBF9F5] dark:bg-[#25221E] border-[#E5DDD0] dark:border-[#342F29] text-[#1C1B18] dark:text-[#F3EFE8] hover:border-[#C9372C]';
                  if (submitted) {
                    if (isCorrect) {
                      cls =
                        'bg-[#E6F4F1] dark:bg-[#132E27] border-[#1D7A67] dark:border-[#34D399] text-[#146353] dark:text-[#6EE7B7] font-bold';
                    } else if (isSelected) {
                      cls =
                        'bg-[#FDECEC] dark:bg-[#331817] border-[#C9372C] dark:border-[#F87171] text-[#B42318] dark:text-[#FCA5A5]';
                    } else {
                      cls = 'bg-[#FBF9F5] dark:bg-[#25221E] border-[#EAE3D5] dark:border-[#342F29] opacity-55';
                    }
                  } else if (isSelected) {
                    cls =
                      'bg-[#C9372C]/10 dark:bg-[#F87171]/15 border-[#C9372C] dark:border-[#F87171] text-[#C9372C] dark:text-[#F87171] font-bold';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={submitted}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className={`min-h-[44px] p-3.5 rounded-xl border text-left text-sm transition-all cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {submitted && (
                <div className="rounded-xl bg-[#FEF9EC] dark:bg-[#2E2513] border border-[#F5DFA6] dark:border-[#6B501B] p-3 text-xs sm:text-sm text-[#4A3A15] dark:text-[#FDE68A] flex items-start gap-2">
                  {picked === q.correctIndex ? (
                    <CheckCircle2 className="w-4 h-4 text-[#1D7A67] dark:text-[#34D399] shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-[#C9372C] dark:text-[#F87171] shrink-0 mt-0.5" />
                  )}
                  <span>
                    <strong>Giải thích:</strong> {q.explanation}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Submit Bar */}
      {!submitted && (
        <div className="flex items-center justify-between gap-3 bg-white dark:bg-[#1C1A17] rounded-2xl border border-[#EAE3D5] dark:border-[#342F29] p-4">
          <span className="text-xs sm:text-sm text-[#5C574F] dark:text-[#B8B0A4]">
            Đã trả lời <strong>{answeredCount}</strong> / {totalQ} câu
          </span>
          <button
            type="button"
            data-testid="hsk-submit-btn"
            onClick={handleRequestSubmit}
            className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#1D7A67] hover:bg-[#156252] dark:bg-[#10B981] dark:text-[#08241C] text-white text-sm font-bold shadow-xs cursor-pointer"
          >
            Nộp bài & Chấm điểm
          </button>
        </div>
      )}
    </div>
  );
};
