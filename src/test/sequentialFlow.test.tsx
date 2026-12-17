import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { clearHeadVerificationCache, clearImportedMedia } from '../utils/mediaStore';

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

describe('Sequential Lesson 1–15 Flow & In-Place Workspace', () => {
  beforeEach(async () => {
    localStorage.clear();
    window.location.hash = '';
    clearHeadVerificationCache();
    await clearImportedMedia();
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = typeof input === 'string' ? input : input.toString();
        if (url.includes('/media/hsk1/')) {
          return {
            ok: true,
            headers: new Headers({ 'content-type': 'audio/mpeg' }),
          } as Response;
        }
        throw new Error('offline in test');
      }),
    );
  });

  afterEach(async () => {
    vi.unstubAllGlobals();
    clearHeadVerificationCache();
    await clearImportedMedia();
  });

  it('lands directly on Lesson 1 of the Lesson 1–15 sequential path without legacy multi-group sidebar or 5-tab bottom bar', async () => {
    render(<App />);

    // Direct landing on Lesson 1 ("AI小语，你好！")
    expect(
      await screen.findByRole('heading', { level: 1, name: 'AI小语，你好！' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Bài 1 \/ 15/i)).toBeInTheDocument();
    expect(window.location.hash).toBe('#/lesson/1');

    // Stepper rail has all 15 sequential lesson steps
    for (let i = 1; i <= 15; i += 1) {
      expect(screen.getByTestId(`lesson-step-${i}`)).toBeInTheDocument();
    }
    expect(screen.getByTestId('lesson-step-1')).toHaveAttribute('aria-current', 'step');

    // Legacy multi-group sidebar, dashboard CTA, and 5-tab mobile bottom nav are absent
    expect(screen.queryByRole('navigation', { name: /Menu chính/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: /Điều hướng nhanh/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Bắt đầu Bài 1 ngay/i })).not.toBeInTheDocument();
  });

  it('steps sequentially Lesson 1 -> Lesson 2 -> Lesson 15 -> Lesson 14 and persists complete-and-next progress', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'AI小语，你好！' }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('prev-lesson-btn')).toBeDisabled();

    // Next Lesson -> Lesson 2
    await user.click(screen.getByTestId('next-lesson-btn'));
    expect(
      await screen.findByRole('heading', { level: 1, name: '我叫李文' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Bài 2 \/ 15/i)).toBeInTheDocument();
    expect(window.location.hash).toBe('#/lesson/2');

    // Jump to Lesson 15 ("大兴机场见！")
    await user.click(screen.getByTestId('lesson-step-15'));
    expect(
      await screen.findByRole('heading', { level: 1, name: '大兴机场见！' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Bài 15 \/ 15/i)).toBeInTheDocument();
    expect(screen.getByTestId('next-lesson-btn')).toBeDisabled();

    // Step back via prev-lesson-btn -> Lesson 14
    await user.click(screen.getByTestId('prev-lesson-btn'));
    expect(
      await screen.findByRole('heading', { level: 1, name: '我看了一个电影' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Bài 14 \/ 15/i)).toBeInTheDocument();

    // Return to Lesson 1 and complete-and-next -> Lesson 2 + persisted completion
    await user.click(screen.getByTestId('lesson-step-1'));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'AI小语，你好！' }),
    ).toBeInTheDocument();
    await user.click(screen.getByTestId('complete-and-next-btn'));

    expect(
      await screen.findByRole('heading', { level: 1, name: '我叫李文' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Đã xong 1\/15 bài/i)).toBeInTheDocument();

    const savedRaw = localStorage.getItem('hanngu_studio_progress_v1');
    expect(savedRaw).toBeTruthy();
    const saved = JSON.parse(savedRaw!) as { completedLessonIds: string[] };
    expect(saved.completedLessonIds).toContain('lesson-1');
  });

  it('provides in-place access to media, vocabulary + flashcards, grammar + persisted notes, PPTX slides, and workbook PDFs', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'AI小语，你好！' }),
    ).toBeInTheDocument();

    // Uncluttered initial landing: heavy secondary panels are collapsed until 1-tap selection
    expect(screen.queryByTestId('slide-deck-viewer')).not.toBeInTheDocument();
    expect(screen.queryByTestId('lesson-vocab-list')).not.toBeInTheDocument();
    expect(screen.queryByTestId('lesson-media-panel')).not.toBeInTheDocument();
    expect(screen.queryByTestId('lesson-note-input')).not.toBeInTheDocument();

    // 1. On-demand streamlined audio panel (textbook PPTX clips)
    await user.click(screen.getByTestId('resource-tab-media'));
    const mediaPanel = await screen.findByTestId('lesson-media-panel');
    expect(within(mediaPanel).getByTestId('media-textbook-audio')).toBeInTheDocument();
    expect(within(mediaPanel).queryByTestId('media-videos')).not.toBeInTheDocument();
    expect(within(mediaPanel).queryByTestId('media-pdfs')).not.toBeInTheDocument();

    // 2. On-demand Vocabulary list (13 items in Lesson 1) + Flashcard toggle
    await user.click(screen.getByTestId('resource-tab-vocab'));
    const vocabList = screen.getByTestId('lesson-vocab-list');
    expect(within(vocabList).getAllByRole('button', { name: /Tập viết/i })).toHaveLength(13);

    await user.click(screen.getByTestId('view-mode-flashcard'));
    expect(screen.getByText(/1 \/ 13/)).toBeInTheDocument();

    await user.click(screen.getByTestId('view-mode-list'));
    expect(screen.getByTestId('lesson-vocab-list')).toBeInTheDocument();

    // 3. On-demand Grammar + Personal Lesson Notes persistence
    await user.click(screen.getByTestId('resource-tab-grammar'));
    expect(screen.getByText(/Ngữ pháp trọng tâm/i)).toBeInTheDocument();
    const noteInput = screen.getByTestId('lesson-note-input');
    await user.type(noteInput, 'Nhớ biến điệu ní hǎo và bú kèqi');
    await user.click(screen.getByTestId('save-lesson-note-btn'));
    expect(await screen.findByText(/Đã lưu ✓/i)).toBeInTheDocument();

    // Switch to Lesson 2 and back to Lesson 1 -> expandedResource resets to null & note persists
    await user.click(screen.getByTestId('lesson-step-2'));
    expect(
      await screen.findByRole('heading', { level: 1, name: '我叫李文' }),
    ).toBeInTheDocument();
    expect(screen.queryByTestId('lesson-note-input')).not.toBeInTheDocument();
    await user.click(screen.getByTestId('lesson-step-1'));
    await user.click(screen.getByTestId('resource-tab-grammar'));
    expect(await screen.findByTestId('lesson-note-input')).toHaveValue(
      'Nhớ biến điệu ní hǎo và bú kèqi',
    );

    // 4. On-demand PPTX SlideDeckViewer navigation
    await user.click(screen.getByTestId('resource-tab-slides'));
    const slideViewer = screen.getByTestId('slide-deck-viewer');
    expect(within(slideViewer).getByTestId('slide-counter')).toHaveTextContent('Slide 1 /');
    await user.click(within(slideViewer).getByTestId('slide-next-btn'));
    expect(within(slideViewer).getByTestId('slide-counter')).toHaveTextContent('Slide 2 /');
  }, 30000);

  it('opens MaterialImporterModal and secondary tools modal from Tools Drawer while preserving the active lesson', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Navigate to Lesson 4 first so we verify non-Lesson-1 preservation
    await user.click(await screen.findByTestId('lesson-step-4'));
    expect(await screen.findByText('我有两个孩子')).toBeInTheDocument();
    expect(window.location.hash).toBe('#/lesson/4');

    // Open Tools Drawer -> Open Grammar tool -> close -> Open Tập viết while preserving Lesson 4
    await user.click(screen.getByTestId('tools-drawer-btn'));
    const drawer = await screen.findByRole('dialog', { name: /Tiện ích học tập/i });
    await user.click(within(drawer).getByTestId('tool-btn-grammar'));

    const grammarModal = await screen.findByTestId('secondary-tool-modal');
    expect(grammarModal).toHaveTextContent(/Bài 4:/i);
    await user.click(within(grammarModal).getByTestId('close-tool-modal-btn'));
    await waitFor(() => {
      expect(screen.queryByTestId('secondary-tool-modal')).not.toBeInTheDocument();
    });
    expect(window.location.hash).toBe('#/lesson/4');

    // Open Tập viết from Tools Drawer -> secondary-tool-modal opens & closing preserves Lesson 4
    await user.click(screen.getByTestId('tools-drawer-btn'));
    const drawerAgain = await screen.findByRole('dialog', { name: /Tiện ích học tập/i });
    await user.click(within(drawerAgain).getByTestId('tool-btn-writing'));

    const toolModal = await screen.findByTestId('secondary-tool-modal');
    expect(toolModal).toHaveTextContent(/Bài 4:/i);
    expect(
      await within(toolModal).findByText(/Tập viết Chữ Hán trên ô Mễ Tự Cách/i),
    ).toBeInTheDocument();

    await user.click(within(toolModal).getByTestId('close-tool-modal-btn'));
    await waitFor(() => {
      expect(screen.queryByTestId('secondary-tool-modal')).not.toBeInTheDocument();
    });
    expect(screen.getByText('我有两个孩子')).toBeInTheDocument();
    expect(screen.getByTestId('lesson-step-4')).toHaveAttribute('aria-current', 'step');
    expect(window.location.hash).toBe('#/lesson/4');
  });
});
