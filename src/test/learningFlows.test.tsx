import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HskMockTestView } from '../components/HskMockTestView';
import { LessonsView } from '../components/LessonsView';
import { PinyinToneLab } from '../components/PinyinToneLab';
import { PracticeArena } from '../components/PracticeArena';
import { WritingStudio } from '../components/WritingStudio';
import { HSK1_LESSONS } from '../data/hsk1Lessons';
import { VOCAB_BY_ID } from '../data/vocabData';
import type { LearningProgress } from '../types/learning';
import { getLocalDateKey, getLocalIsoWeekKey } from '../utils/quests';

function makeProgress(overrides?: Partial<LearningProgress>): LearningProgress {
  const today = getLocalDateKey();
  const weekKey = getLocalIsoWeekKey();
  return {
    curriculumSchemaVersion: 2,
    xp: 0,
    streakDays: 1,
    lastActiveDate: today,
    dailyGoalXp: 50,
    dailyXp: 0,
    dailyXpDate: today,
    totalReviews: 0,
    completedLessonIds: [],
    completedReadingIds: [],
    masteredVocabIds: [],
    savedVocabIds: [],
    hskBestScores: {},
    questState: {
      daily: { periodKey: today, counters: {}, claimedIds: [], rewardedVocabIds: [] },
      weekly: { periodKey: weekKey, counters: {}, claimedIds: [], rewardedVocabIds: [] },
    },
    mistakes: [],
    practicedHanzi: [],
    srs: {},
    preferences: {
      showPinyin: true,
      toneColors: true,
      speechRate: 0.85,
      showHanViet: true,
      theme: 'light',
      readingViewMode: 'list',
    },
    ...overrides,
  };
}

describe('Learning Flows — Pinyin, Lessons, Practice, Mock Test, Writing', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('PinyinToneLab handles tone selection and minimal-pair drill scoring + quest tracking', async () => {
    const user = userEvent.setup();
    const onTrackActivity = vi.fn();

    render(<PinyinToneLab speechRate={0.85} onTrackActivity={onTrackActivity} />);

    // Select Tone 3
    await user.click(screen.getByRole('button', { name: /Thanh 3/i }));
    expect(screen.getByRole('heading', { name: /Thanh 3/i })).toBeInTheDocument();

    // Switch to drill tab
    await user.click(screen.getByRole('button', { name: /Luyện nghe cặp âm/i }));
    expect(screen.getByText(/Đúng: 0\/0/i)).toBeInTheDocument();

    // Answer the first drill ("你好") correctly
    await user.click(screen.getByRole('button', { name: /你好/ }));
    expect(screen.getByText(/Đúng: 1\/1/i)).toBeInTheDocument();
    expect(onTrackActivity).toHaveBeenCalledWith('pinyin_drills', 1);
  });

  it('LessonsView supports 3-tier HSK 1–3 filtering, quiz XP anti-farming, and VocabFlashcardDeck flip & Hán-Việt', async () => {
    const user = userEvent.setup();
    const onAddXp = vi.fn();
    const onSelectLesson = vi.fn();
    const onToggleMasteredVocab = vi.fn();
    const onUpdatePreferences = vi.fn();

    const { rerender } = render(
      <LessonsView
        selectedLessonId={null}
        onSelectLesson={onSelectLesson}
        progress={makeProgress()}
        onToggleMasteredVocab={onToggleMasteredVocab}
        onMarkLessonCompleted={vi.fn()}
        onAddXp={onAddXp}
        onOpenWritingChar={vi.fn()}
        onUpdatePreferences={onUpdatePreferences}
      />,
    );

    // 3-tier filtering tabs
    expect(screen.getByRole('button', { name: 'Tất cả (37)' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'HSK 1 (15 bài)' }));
    expect(screen.getByText(/0 \/ 15 bài/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'HSK 2 (12 bài)' }));
    expect(screen.getByText(/0 \/ 12 bài/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'HSK 3 (10 bài)' }));
    expect(screen.getByText(/0 \/ 10 bài/i)).toBeInTheDocument();

    // Open Lesson 1
    const lesson1 = HSK1_LESSONS[0];
    rerender(
      <LessonsView
        selectedLessonId="lesson-1"
        onSelectLesson={onSelectLesson}
        progress={makeProgress({
          preferences: { ...makeProgress().preferences, readingViewMode: 'flashcard' },
        })}
        onToggleMasteredVocab={onToggleMasteredVocab}
        onMarkLessonCompleted={vi.fn()}
        onAddXp={onAddXp}
        onOpenWritingChar={vi.fn()}
        onUpdatePreferences={onUpdatePreferences}
      />,
    );

    // VocabFlashcardDeck flip & Hán-Việt badge
    const firstVocab = VOCAB_BY_ID[lesson1.vocabIds[0]];
    await user.click(screen.getByRole('button', { name: /Lật thẻ/i }));
    const hvBadge = screen.getByTestId('flashcard-hanviet-badge');
    expect(hvBadge).toHaveTextContent(firstVocab.hanViet);

    // Switch to Practice & Quiz tab and test anti-farming on retry
    await user.click(screen.getByRole('button', { name: /4\. Luyện tập & Kiểm tra/i }));
    const q1 = lesson1.quiz[0];
    const correctOptionText = q1.options[q1.correctIndex];
    await user.click(screen.getByRole('button', { name: correctOptionText }));
    expect(onAddXp).toHaveBeenCalledTimes(1);
    expect(onAddXp).toHaveBeenCalledWith(15);

    // Reset quiz and answer the exact same question again -> NO duplicate XP
    await user.click(screen.getAllByRole('button', { name: /Làm lại trắc nghiệm/i })[0]);
    await user.click(screen.getByRole('button', { name: correctOptionText }));
    expect(onAddXp).toHaveBeenCalledTimes(1);
  });

  it('PracticeArena handles SRS flip & rating, Contextual Cloze Drill, and Mistake Notebook', async () => {
    const user = userEvent.setup();
    const onReviewSrsCard = vi.fn();
    const onTrackActivity = vi.fn();
    const onLogMistake = vi.fn();
    const onClearMistake = vi.fn();

    const progress = makeProgress({
      mistakes: [
        {
          id: 'vocab:v-nihao',
          kind: 'vocab',
          hanzi: '你好',
          pinyin: 'nǐ hǎo',
          meaning: 'Xin chào',
          prompt: 'Nghe chọn nghĩa: 你好',
          correctAnswer: '你好 (nǐ hǎo) — Xin chào',
          wrongCount: 2,
          lastMissedAt: Date.now(),
        },
      ],
    });

    render(
      <PracticeArena
        progress={progress}
        onReviewSrsCard={onReviewSrsCard}
        onAddXp={vi.fn()}
        onOpenWritingChar={vi.fn()}
        onTrackActivity={onTrackActivity}
        onLogMistake={onLogMistake}
        onClearMistake={onClearMistake}
      />,
    );

    // SRS flip helper button + rating
    await user.click(screen.getByTestId('srs-flip-btn'));
    await user.click(screen.getByTestId('srs-rate-good'));
    expect(onReviewSrsCard).toHaveBeenCalledTimes(1);
    expect(onReviewSrsCard.mock.calls[0][1]).toBe('good');

    // Contextual Cloze Drill
    await user.click(screen.getByTestId('practice-mode-cloze'));
    expect(screen.getByText(/Điền từ thích hợp vào chỗ trống/i)).toBeInTheDocument();
    const clozeOptions = screen
      .getAllByRole('button')
      .filter((btn) => btn.getAttribute('data-testid')?.startsWith('cloze-opt-'));
    expect(clozeOptions).toHaveLength(4);
    await user.click(clozeOptions[0]);
    expect(screen.getByRole('button', { name: /Câu tiếp theo/i })).toBeInTheDocument();

    // Mistake Notebook view & clearing
    await user.click(screen.getByTestId('practice-mode-mistakes'));
    expect(screen.getByTestId('mistake-item-vocab:v-nihao')).toBeInTheDocument();
    await user.click(screen.getByTestId('clear-mistake-vocab:v-nihao'));
    expect(onClearMistake).toHaveBeenCalledWith('vocab:v-nihao');
  });

  it('HskMockTestView shows incomplete-submit alertdialog, exit alertdialog, and auto-submits at 00:00', () => {
    const onRecordHskScore = vi.fn();

    render(
      <HskMockTestView
        progress={makeProgress()}
        onRecordHskScore={onRecordHskScore}
      />,
    );

    vi.useFakeTimers();

    // Start HSK 1 exam
    const startBtns = screen.getAllByRole('button', { name: /Bắt đầu thi thử/i });
    fireEvent.click(startBtns[0]);
    expect(screen.getByTestId('hsk-countdown-timer')).toHaveTextContent('12:00');

    // Answer 1 question -> request exit opens alertdialog
    const firstOptionBtn = screen
      .getAllByRole('button')
      .find((b) => b.textContent?.includes('Tôi tên là Lý Văn, tôi là người Trung Quốc.'));
    expect(firstOptionBtn).toBeDefined();
    fireEvent.click(firstOptionBtn!);

    fireEvent.click(screen.getByRole('button', { name: /Thoát đề/i }));
    const exitDialog = screen.getByRole('alertdialog');
    expect(within(exitDialog).getByText(/Bạn muốn thoát bài thi thử/i)).toBeInTheDocument();
    fireEvent.click(within(exitDialog).getByRole('button', { name: /Tiếp tục làm bài/i }));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();

    // Request incomplete submit -> opens alertdialog
    fireEvent.click(screen.getByTestId('hsk-submit-btn'));
    const submitDialog = screen.getByRole('alertdialog');
    expect(within(submitDialog).getByText(/Bạn vẫn còn câu chưa trả lời/i)).toBeInTheDocument();
    fireEvent.click(within(submitDialog).getByRole('button', { name: /Tiếp tục làm bài/i }));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();

    // Advance timer to 00:00 -> auto-submits WITHOUT showing submit confirmation modal
    act(() => {
      vi.advanceTimersByTime(12 * 60 * 1000);
    });
    act(() => {
      vi.advanceTimersByTime(10);
    });
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(onRecordHskScore).toHaveBeenCalledWith('HSK 1', expect.any(Number));

    vi.useRealTimers();
  });

  it('WritingStudio validates non-Hanzi input, falls back offline when fetch fails, and recovers preferredMode on character switch', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn((url: string) => {
      if (url.includes(encodeURIComponent('好'))) {
        return Promise.reject(new Error('Network offline'));
      }
      return Promise.resolve(
        new Response(
          JSON.stringify({
            strokes: ['M 100 100 L 200 200'],
            medians: [[[100, 100], [200, 200]]],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );
    });
    vi.stubGlobal('fetch', fetchMock);

    render(
      <WritingStudio
        initialChar="好"
        speechRate={0.85}
        practicedHanzi={[]}
        onMarkHanziPracticed={vi.fn()}
      />,
    );

    // Offline fallback triggers when fetch rejects for '好'
    expect(
      await screen.findByText(/Không tải được dữ liệu nét trực tuyến/i),
    ).toBeInTheDocument();
    expect(screen.getByTestId('writing-retry-btn')).toBeInTheDocument();

    // Non-Hanzi custom input validation
    const input = screen.getByTestId('custom-hanzi-input');
    await user.type(input, 'abc123');
    await user.click(screen.getByTestId('custom-hanzi-submit'));
    expect(screen.getByTestId('custom-hanzi-error')).toHaveTextContent(
      /Vui lòng nhập ít nhất 1 chữ Hán/i,
    );

    // Switch to '爱' (which succeeds via mocked fetch) -> recovers from freehand back to preferredMode ('animate')
    await user.clear(input);
    await user.type(input, '爱');
    await user.click(screen.getByTestId('custom-hanzi-submit'));

    await waitFor(() => {
      expect(screen.queryByTestId('writing-retry-btn')).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Chạy lại nét mẫu/i })).toBeInTheDocument();
    });
  });
});
