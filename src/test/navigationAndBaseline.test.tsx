import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { DictionaryView } from '../components/DictionaryView';
import type { LearningProgress } from '../types/learning';
import { getLocalDateKey, getLocalIsoWeekKey } from '../utils/quests';

const mockCapacitor = vi.hoisted(() => ({
  isNativePlatform: vi.fn(() => false),
  httpGet: vi.fn(),
  download: vi.fn(),
  setBundle: vi.fn(),
  notifyAppReady: vi.fn(),
}));

vi.mock('@capacitor/core', () => ({
  Capacitor: {
    isNativePlatform: mockCapacitor.isNativePlatform,
  },
  CapacitorHttp: {
    get: mockCapacitor.httpGet,
  },
}));

vi.mock('@capgo/capacitor-updater', () => ({
  CapacitorUpdater: {
    download: mockCapacitor.download,
    set: mockCapacitor.setBundle,
    notifyAppReady: mockCapacitor.notifyAppReady,
  },
}));

const RADICALS_16 = ['亻', '女', '口', '氵', '木', '心', '讠', '扌', '日', '月', '火', '艹', '宀', '辶', '饣', '钅'];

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

describe('Baseline & R1 UX/UI Navigation & Regression', () => {
  beforeEach(() => {
    mockCapacitor.isNativePlatform.mockReturnValue(false);
    mockCapacitor.httpGet.mockReset();
    mockCapacitor.download.mockReset();
    mockCapacitor.setBundle.mockReset();
    mockCapacitor.notifyAppReady.mockReset();
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline in test'))));
  });

  it('preserves active lesson context across Lesson -> Writing modal -> BackBar and Secondary Tool -> Lesson return', async () => {
    const user = userEvent.setup();
    render(<App />);

    // 1. Direct landing on Lesson 1 -> Vocab Tập viết -> secondary-tool-modal -> BackBar returns to Lesson 1
    expect(
      await screen.findByRole('heading', { level: 1, name: 'AI小语，你好！' }),
    ).toBeInTheDocument();

    const vocabList = await screen.findByTestId('lesson-vocab-list');
    const writingButtons = within(vocabList).getAllByRole('button', { name: /Tập viết/i });
    await user.click(writingButtons[0]);

    const toolModal = await screen.findByTestId('secondary-tool-modal');
    expect(
      await within(toolModal).findByText(/Tập viết Chữ Hán trên ô Mễ Tự Cách/i),
    ).toBeInTheDocument();
    const backBtn = within(toolModal).getByTestId('contextual-back-btn');
    expect(backBtn).toHaveTextContent(/Quay lại Bài 1/i);

    await user.click(backBtn);
    await waitFor(() => {
      expect(screen.queryByTestId('secondary-tool-modal')).not.toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 1, name: 'AI小语，你好！' })).toBeInTheDocument();
      expect(window.location.hash).toBe('#/lesson/1');
    });

    // 2. Step to Lesson 3 -> Open Dictionary tool from Tools Drawer -> BackBar returns to Lesson 3
    await user.click(screen.getByTestId('lesson-step-3'));
    expect(await screen.findByText('我是中国人')).toBeInTheDocument();

    await user.click(screen.getByTestId('tools-drawer-btn'));
    const drawer = await screen.findByRole('dialog', { name: /Tài liệu & Công cụ/i });
    await user.click(within(drawer).getByTestId('tool-btn-dictionary'));

    const dictModal = await screen.findByTestId('secondary-tool-modal');
    expect(await within(dictModal).findByTestId('dictionary-list')).toBeInTheDocument();
    const dictBackBtn = within(dictModal).getByTestId('contextual-back-btn');
    expect(dictBackBtn).toHaveTextContent(/Quay lại Bài 3/i);

    await user.click(dictBackBtn);
    await waitFor(() => {
      expect(screen.queryByTestId('secondary-tool-modal')).not.toBeInTheDocument();
      expect(screen.getByText('我是中国人')).toBeInTheDocument();
      expect(window.location.hash).toBe('#/lesson/3');
    });
  });

  it('filters accurately across all 16/16 RADICAL_FILTERS, shows empty state CTA, and keeps SpeakButton & Tập viết separated', async () => {
    const onOpenWritingChar = vi.fn();

    render(
      <DictionaryView
        progress={makeProgress()}
        onToggleMasteredVocab={vi.fn()}
        onToggleSavedVocab={vi.fn()}
        onOpenWritingChar={onOpenWritingChar}
        onOpenLesson={vi.fn()}
      />,
    );

    // Open radical picker
    fireEvent.click(screen.getByText(/Tra bộ thủ/i).closest('button')!);
    const radicalPicker = screen.getByText(/Chọn bộ thủ:/i).parentElement!;
    const radicalButtons = Array.from(radicalPicker.querySelectorAll('button'));

    for (const radical of RADICALS_16) {
      const btn = radicalButtons.find((b) => b.textContent?.startsWith(radical));
      expect(btn, `Radical button ${radical} should exist`).toBeDefined();
      fireEvent.click(btn!);
      const rows = screen.queryAllByTestId('dictionary-row');
      expect(rows.length, `Radical ${radical} should match >= 1 vocab item`).toBeGreaterThan(0);

      // Verify separated SpeakButton and Tập viết sibling buttons inside the first row
      const firstRow = rows[0];
      const speakBtn = within(firstRow).getByLabelText(/Nghe phát âm/i);
      const writeBtn = within(firstRow).getByTitle(/Tập viết chữ/i);
      expect(speakBtn.tagName).toBe('BUTTON');
      expect(writeBtn.tagName).toBe('BUTTON');
      expect(speakBtn.contains(writeBtn)).toBe(false);
      expect(writeBtn.contains(speakBtn)).toBe(false);
    }

    // Trigger empty state with impossible query
    const input = screen.getByPlaceholderText(/Tìm theo chữ Hán/i);
    fireEvent.change(input, { target: { value: 'zzzzzz_khong_ton_tai' } });

    const emptyState = await screen.findByTestId('dictionary-empty-state');
    expect(emptyState).toBeInTheDocument();
    const resetFiltersBtn = within(emptyState).getByText(/Xóa tất cả bộ lọc/i).closest('button')!;
    fireEvent.click(resetFiltersBtn);

    expect(screen.queryByTestId('dictionary-empty-state')).not.toBeInTheDocument();
    expect(screen.getAllByTestId('dictionary-row').length).toBe(24);
  }, 60000);

  it('supports MinimalShell tools drawer Escape close + aria-modal, theme-toggle, showHanViet toggle, and QuickLookupModal search & navigation', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Open Tools Drawer
    await user.click(screen.getByTestId('tools-drawer-btn'));
    const drawer = await screen.findByRole('dialog', { name: /Tài liệu & Công cụ/i });
    expect(drawer).toHaveAttribute('aria-modal', 'true');
    expect(document.body.style.overflow).toBe('hidden');

    // Web OTA button inside Tools Drawer shows live status without calling window.location.reload
    const updateBtn = within(drawer).getByRole('button', { name: /Cập nhật/i });
    await user.click(updateBtn);
    expect(await within(drawer).findByText(/Bản web luôn mới nhất ✓/i)).toBeInTheDocument();

    // Close drawer via Escape
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: /Tài liệu & Công cụ/i })).not.toBeInTheDocument();
    });
    expect(document.body.style.overflow).toBe('');

    // Toggle theme
    const themeToggle = screen.getByTestId('theme-toggle');
    await user.click(themeToggle);
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    // Toggle showHanViet off and verify SequentialLessonWorkspace hides Hán-Việt badges
    expect(screen.getAllByText(/^Hán-Việt:/i).length).toBeGreaterThan(0);
    const hanVietToggle = screen.getByTestId('hanviet-toggle');
    expect(hanVietToggle).toHaveAttribute('aria-pressed', 'true');
    await user.click(hanVietToggle);
    expect(hanVietToggle).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryAllByText(/^Hán-Việt:/i)).toHaveLength(0);

    // QuickLookupModal search & navigate to Lesson 3
    await user.click(screen.getByRole('button', { name: /Tra cứu nhanh/i }));
    const lookupDialog = await screen.findByRole('dialog', {
      name: /Tra cứu nhanh từ vựng HSK 1–3/i,
    });
    const lookupInput = within(lookupDialog).getByRole('searchbox', {
      name: /Tìm kiếm từ vựng nhanh/i,
    });
    await user.type(lookupInput, 'zhongguo');

    const openLessonBtn = await within(lookupDialog).findByRole('button', {
      name: /Mở Bài 3/i,
    });
    await user.click(openLessonBtn);

    expect(await screen.findByText(/Bài 3 \/ 15/i)).toBeInTheDocument();
    expect(screen.getByText('我是中国人')).toBeInTheDocument();
    expect(screen.queryAllByText(/^Hán-Việt:/i)).toHaveLength(0);
  });

  it('handles otaUpdater web fallback and native CapacitorHttp download path cleanly', async () => {
    const { checkAndApplyOtaUpdate, initOtaUpdater } = await import('../utils/otaUpdater');

    // Web fallback
    const reloadSpy = vi.fn();
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { ...window.location, reload: reloadSpy },
    });
    mockCapacitor.isNativePlatform.mockReturnValue(false);
    await initOtaUpdater();
    expect(mockCapacitor.notifyAppReady).not.toHaveBeenCalled();
    expect(await checkAndApplyOtaUpdate()).toEqual({ status: 'web' });
    expect(reloadSpy).toHaveBeenCalledTimes(1);

    // Native CapacitorHttp flow
    mockCapacitor.isNativePlatform.mockReturnValue(true);
    mockCapacitor.notifyAppReady.mockResolvedValueOnce(undefined);
    await initOtaUpdater();
    expect(mockCapacitor.notifyAppReady).toHaveBeenCalledTimes(1);

    mockCapacitor.httpGet.mockResolvedValueOnce({
      status: 200,
      data: { version: '2.1.0', url: 'https://example.com/bundle.zip' },
    });
    mockCapacitor.download.mockResolvedValueOnce({ id: 'bundle-210' });
    mockCapacitor.setBundle.mockResolvedValueOnce(undefined);

    const updateResult = await checkAndApplyOtaUpdate();
    expect(updateResult).toEqual({ status: 'updated', detail: 'v2.1.0' });
    expect(mockCapacitor.httpGet).toHaveBeenCalledTimes(1);
    expect(mockCapacitor.download).toHaveBeenCalledWith({
      url: 'https://example.com/bundle.zip',
      version: '2.1.0',
    });
    expect(mockCapacitor.setBundle).toHaveBeenCalledWith({ id: 'bundle-210' });
    expect(localStorage.getItem('hanngu_ota_version')).toBe('2.1.0');

    // Second check with same version returns 'latest'
    mockCapacitor.httpGet.mockResolvedValueOnce({
      status: 200,
      data: JSON.stringify({ version: '2.1.0', url: 'https://example.com/bundle.zip' }),
    });
    expect(await checkAndApplyOtaUpdate()).toEqual({ status: 'latest', detail: 'v2.1.0' });
  });
});
