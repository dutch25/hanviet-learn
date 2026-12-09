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

  it('preserves BackBar context across Dashboard -> Lesson -> Writing -> BackBar and Reading -> Writing -> BackBar', async () => {
    const user = userEvent.setup();
    render(<App />);

    // 1. Dashboard -> Lesson 1 -> Dialogue subtab -> Writing -> BackBar
    await user.click(screen.getByRole('button', { name: /Bắt đầu Bài 1 ngay/i }));
    expect(await screen.findByText(/Bài 1 · HSK 1/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /2\. Hội thoại/i }));
    await user.click(screen.getByRole('button', { name: /1\. Từ vựng/i }));

    const vocabList = await screen.findByTestId('lesson-vocab-list');
    const writingButtons = within(vocabList).getAllByRole('button', { name: /Tập viết/i });
    await user.click(writingButtons[0]);

    expect(
      await screen.findByText(/Tập viết Chữ Hán trên ô Mễ Tự Cách/i),
    ).toBeInTheDocument();
    const backBtn = screen.getByTestId('contextual-back-btn');
    expect(backBtn).toHaveTextContent(/Quay lại Bài 1/i);

    await user.click(backBtn);
    await waitFor(() => {
      expect(screen.getByText(/Bài 1 · HSK 1/i)).toBeInTheDocument();
    });

    // 2. Reading -> Passage -> Writing -> BackBar returns to the exact Reading passage
    const bottomNav = screen.getByRole('navigation', { name: /Điều hướng nhanh/i });
    await user.click(within(bottomNav).getByTestId('bottom-menu-btn'));
    await user.click(await screen.findByRole('button', { name: /Đọc hiểu phân cấp/i }));

    const passageCard = await screen.findByTestId('reading-card-read-hsk1-1');
    await user.click(passageCard);
    expect(
      (await screen.findAllByText(/Xin chào, tôi là sinh viên Việt Nam/i)).length,
    ).toBeGreaterThan(0);

    // Click first token ("你好") in the passage to open Word Inspector
    const tokenBtn = screen.getAllByTitle(/Tra từ: 你好/i)[0];
    await user.click(tokenBtn);

    const writeBtns = await screen.findAllByRole('button', { name: /Tập viết 你/i });
    await user.click(writeBtns[0]);

    expect(
      await screen.findByText(/Tập viết Chữ Hán trên ô Mễ Tự Cách/i),
    ).toBeInTheDocument();
    const readingBackBtn = screen.getByTestId('contextual-back-btn');
    expect(readingBackBtn).toHaveTextContent(/Quay lại Bài đọc · HSK 1/i);

    await user.click(readingBackBtn);
    await waitFor(() => {
      expect(
        screen.getAllByText(/Xin chào, tôi là sinh viên Việt Nam/i).length,
      ).toBeGreaterThan(0);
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

  it('supports AppShell mobile drawer Escape close + aria-modal, theme-toggle, showHanViet toggle, and QuickLookupModal search & navigation', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Open mobile drawer
    await user.click(screen.getByRole('button', { name: /Mở menu điều hướng/i }));
    const drawer = await screen.findByRole('dialog', { name: /Menu điều hướng/i });
    expect(drawer).toHaveAttribute('aria-modal', 'true');
    expect(document.body.style.overflow).toBe('hidden');

    // Close drawer via Escape
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: /Menu điều hướng/i })).not.toBeInTheDocument();
    });
    expect(document.body.style.overflow).toBe('');

    // Web OTA button inside sidebar shows live status without calling window.location.reload
    const updateBtns = screen.getAllByRole('button', { name: /Cập nhật/i });
    await user.click(updateBtns[0]);
    expect(await screen.findByText(/Bản web luôn mới nhất ✓/i)).toBeInTheDocument();

    // Toggle theme
    const themeToggle = screen.getByTestId('theme-toggle');
    await user.click(themeToggle);
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    // Toggle showHanViet off and verify Lesson view hides Hán-Việt badges
    const hanVietToggle = screen.getAllByTestId('hanviet-toggle')[0];
    expect(hanVietToggle).toHaveAttribute('aria-pressed', 'true');
    await user.click(hanVietToggle);
    expect(hanVietToggle).toHaveAttribute('aria-pressed', 'false');

    // QuickLookupModal search & navigate to lesson
    await user.click(screen.getByRole('button', { name: /Tra cứu nhanh/i }));
    const lookupDialog = await screen.findByRole('dialog', {
      name: /Tra cứu nhanh từ vựng HSK 1–3/i,
    });
    const lookupInput = within(lookupDialog).getByRole('searchbox', {
      name: /Tìm kiếm từ vựng nhanh/i,
    });
    await user.type(lookupInput, 'nihao');

    const openLessonBtn = await within(lookupDialog).findByRole('button', {
      name: /Mở Bài 1/i,
    });
    await user.click(openLessonBtn);

    expect(await screen.findByText(/Bài 1 · HSK 1/i)).toBeInTheDocument();
    expect(screen.queryAllByTestId('lesson-hanviet-badge')).toHaveLength(0);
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
