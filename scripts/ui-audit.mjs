import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { chromium } from 'playwright-core';

const ROOT_DIR = process.cwd();
const DEFAULT_SCREENSHOT_DIR =
  'C:\\Users\\Dutch\\.gemini\\antigravity\\scratch\\teamwork_tmp\\61859f7b-f86d-4df7-8154-6c5c6e3b4560\\ui-audit-screenshots';

function resolveScreenshotDir() {
  const raw = process.env.UI_AUDIT_SCREENSHOT_DIR;
  if (raw === 'none' || raw === '0' || raw === 'false') {
    return null;
  }
  const target = path.resolve(raw && raw.trim() ? raw.trim() : DEFAULT_SCREENSHOT_DIR);
  const rel = path.relative(ROOT_DIR, target);
  if (!rel.startsWith('..') && !path.isAbsolute(rel)) {
    throw new Error(
      `Refusing to write UI audit screenshots inside workspace (${target}). Set UI_AUDIT_SCREENSHOT_DIR to an external temp path.`,
    );
  }
  return target;
}

const BROWSER_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];

function findBrowserExecutable() {
  for (const candidate of BROWSER_CANDIDATES) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  throw new Error(
    `Could not find Chrome or Edge executable. Checked:\n${BROWSER_CANDIDATES.join('\n')}`,
  );
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      if (!addr || typeof addr === 'string') {
        srv.close(() => reject(new Error('Failed to resolve free port')));
        return;
      }
      const { port } = addr;
      srv.close(() => resolve(port));
    });
  });
}

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Server still starting
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Timed out waiting for preview server at ${url}`);
}

function runBuildIfNeeded() {
  const distIndex = path.join(ROOT_DIR, 'dist', 'index.html');
  if (fs.existsSync(distIndex)) {
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    const child = spawn(
      process.platform === 'win32' ? 'cmd.exe' : 'npm',
      process.platform === 'win32' ? ['/c', 'npm run build'] : ['run', 'build'],
      { cwd: ROOT_DIR, stdio: 'inherit' },
    );
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Build failed with exit code ${code}`));
    });
  });
}

const VIEWPORTS = [
  { name: 'mobile-320', width: 320, height: 568, isMobile: true },
  { name: 'mobile-390', width: 390, height: 844, isMobile: true },
  { name: 'desktop-1280', width: 1280, height: 800, isMobile: false },
];

async function saveScreenshot(page, screenshotDir, fileName, savedScreenshots) {
  if (!screenshotDir) return;
  fs.mkdirSync(screenshotDir, { recursive: true });
  const outPath = path.join(screenshotDir, fileName);
  await page.screenshot({ path: outPath, fullPage: false });
  savedScreenshots.push(outPath);
}

async function checkLayoutInvariants(page, viewport, stepLabel, failures) {
  const metrics = await page.evaluate(() => {
    const docEl = document.documentElement;
    const scrollWidth = docEl.scrollWidth;
    const innerWidth = window.innerWidth;

    const interactiveEls = Array.from(
      document.querySelectorAll('button, a[href], input, select, textarea'),
    );

    const smallControls = [];
    for (const el of interactiveEls) {
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
        continue;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        continue;
      }
      const visibleText = (
        (el instanceof HTMLElement ? el.innerText : el.textContent) || ''
      ).trim();
      const labelText = (
        visibleText ||
        el.getAttribute('aria-label') ||
        el.getAttribute('title') ||
        ''
      ).trim();
      const isIconOnly = el.tagName === 'BUTTON' && visibleText.length === 0;
      if (rect.height < 43.5 || (isIconOnly && rect.width < 43.5)) {
        smallControls.push({
          tag: el.tagName.toLowerCase(),
          label:
            labelText.slice(0, 50) ||
            el.getAttribute('data-testid') ||
            el.className.slice(0, 40),
          width: Math.round(rect.width * 10) / 10,
          height: Math.round(rect.height * 10) / 10,
        });
      }
    }

    const brokenImages = [];
    for (const img of Array.from(document.querySelectorAll('img'))) {
      const style = window.getComputedStyle(img);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      if (img.complete && img.naturalWidth === 0) {
        brokenImages.push(img.getAttribute('src') || img.getAttribute('alt') || 'unknown-img');
      }
    }

    return { scrollWidth, innerWidth, smallControls, brokenImages };
  });

  if (metrics.scrollWidth > metrics.innerWidth) {
    failures.push(
      `[${viewport.name}] [${stepLabel}] Horizontal overflow: scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`,
    );
  }

  if (viewport.isMobile && metrics.smallControls.length > 0) {
    for (const ctrl of metrics.smallControls) {
      failures.push(
        `[${viewport.name}] [${stepLabel}] Control <${ctrl.tag}> "${ctrl.label}" is smaller than 44px: ${ctrl.width}x${ctrl.height}px`,
      );
    }
  }

  if (metrics.brokenImages.length > 0) {
    for (const imgSrc of metrics.brokenImages) {
      failures.push(`[${viewport.name}] [${stepLabel}] Broken <img> detected: ${imgSrc}`);
    }
  }
}

async function verifyVisibleSlideImages(page, viewport, stepLabel, failures) {
  const viewer = page.getByTestId('slide-deck-viewer');
  await viewer.scrollIntoViewIfNeeded();
  await page.waitForTimeout(250);

  const imgStats = await page.evaluate(async () => {
    const imgs = Array.from(document.querySelectorAll('[data-testid="slide-deck-viewer"] img'));
    const results = [];
    for (const img of imgs) {
      img.loading = 'eager';
      if (!img.complete) {
        await new Promise((resolve) => {
          img.addEventListener('load', resolve, { once: true });
          img.addEventListener('error', resolve, { once: true });
          setTimeout(resolve, 4000);
        });
      }
      results.push({
        src: img.getAttribute('src') || '',
        complete: img.complete,
        naturalWidth: img.naturalWidth,
      });
    }
    return results;
  });

  for (const item of imgStats) {
    if (!item.complete || item.naturalWidth === 0) {
      failures.push(
        `[${viewport.name}] [${stepLabel}] Slide image failed to load: ${item.src} (complete=${item.complete}, naturalWidth=${item.naturalWidth})`,
      );
    }
  }
}

async function auditViewport(browser, baseUrl, viewport, failures, screenshotDir, savedScreenshots) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
  });
  const page = await context.newPage();

  const consoleErrors = [];
  const pageErrors = [];
  const httpErrors = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });
  page.on('response', (res) => {
    if (res.status() >= 400) {
      httpErrors.push(`${res.status()} ${res.url()}`);
    }
  });

  // Mock HanziWriter CDN cleanly so audit runs 100% offline with zero spurious network errors
  await page.route('https://cdn.jsdelivr.net/npm/hanzi-writer-data*', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        strokes: ['M 120 200 L 800 200', 'M 500 120 L 500 850'],
        medians: [
          [
            [120, 200],
            [800, 200],
          ],
          [
            [500, 120],
            [500, 850],
          ],
        ],
      }),
    });
  });

  // Block Google Fonts external requests cleanly so offline audit never stalls
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' }),
  );
  await page.route('https://fonts.gstatic.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'font/woff2', body: '' }),
  );

  try {
    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-testid="lesson-step-1"]', { timeout: 10000 });

    // 1. Verify immediate uncluttered landing on Guided Stage for Lesson 1–15 sequential path
    const landingState = await page.evaluate(() => ({
      text: document.body.innerText,
      hasLegacySidebar: Boolean(document.querySelector('nav[aria-label="Menu chính"]')),
      hasLegacyBottomNav: Boolean(document.querySelector('nav[aria-label="Điều hướng nhanh"]')),
      stepCount: document.querySelectorAll('[data-testid^="lesson-step-"]').length,
      hasGuideStrip: Boolean(document.querySelector('[data-testid="beginner-guide-strip"]')),
      hasSpotlightCard: Boolean(document.querySelector('[data-testid="spotlight-word-card"]')),
      hasCollapsedSlides: !document.querySelector('[data-testid="slide-deck-viewer"]'),
      hasCollapsedVocabList: !document.querySelector('[data-testid="lesson-vocab-list"]'),
      hasCollapsedMediaPanel: !document.querySelector('[data-testid="lesson-media-panel"]'),
      hasCollapsedNoteInput: !document.querySelector('[data-testid="lesson-note-input"]'),
    }));

    if (!landingState.text.includes('AI小语，你好！') || !landingState.text.includes('Bài 1 / 15')) {
      failures.push(`[${viewport.name}] [Landing] Did not land directly on Lesson 1 (AI小语，你好！ / Bài 1 / 15).`);
    }
    if (landingState.hasLegacySidebar) {
      failures.push(`[${viewport.name}] [Landing] Legacy multi-group sidebar detected in main view.`);
    }
    if (landingState.hasLegacyBottomNav) {
      failures.push(`[${viewport.name}] [Landing] Legacy 5-tab bottom navigation detected in main view.`);
    }
    if (landingState.stepCount !== 15) {
      failures.push(`[${viewport.name}] [Landing] Expected 15 sequential lesson steps, found ${landingState.stepCount}.`);
    }
    if (!landingState.hasGuideStrip || !landingState.hasSpotlightCard) {
      failures.push(`[${viewport.name}] [Landing] Missing beginner-guide-strip or spotlight-word-card on initial screen.`);
    }
    if (
      !landingState.hasCollapsedSlides ||
      !landingState.hasCollapsedVocabList ||
      !landingState.hasCollapsedMediaPanel ||
      !landingState.hasCollapsedNoteInput
    ) {
      failures.push(`[${viewport.name}] [Landing] Heavy secondary panels should be collapsed by default on landing.`);
    }

    await checkLayoutInvariants(page, viewport, 'Lesson1Landing', failures);

    if (viewport.name === 'mobile-320') {
      await saveScreenshot(page, screenshotDir, 'mobile-320-lesson1.png', savedScreenshots);
    } else if (viewport.name === 'mobile-390') {
      await saveScreenshot(page, screenshotDir, 'mobile-390-lesson1.png', savedScreenshots);
    } else if (viewport.name === 'desktop-1280') {
      await saveScreenshot(page, screenshotDir, 'desktop-1280-lesson1.png', savedScreenshots);
    }

    // 2. Sequential stepping: Lesson 1 -> Lesson 2 -> Lesson 15 -> Lesson 14 -> Lesson 1
    await page.getByTestId('next-lesson-btn').click();
    await page.waitForSelector('h1:has-text("我叫李文")');
    await checkLayoutInvariants(page, viewport, 'Lesson2', failures);

    await page.getByTestId('lesson-step-15').click();
    await page.waitForSelector('h1:has-text("大兴机场见！")');
    await checkLayoutInvariants(page, viewport, 'Lesson15', failures);

    await page.getByTestId('prev-lesson-btn').click();
    await page.waitForSelector('h1:has-text("我看了一个电影")');
    await checkLayoutInvariants(page, viewport, 'Lesson14', failures);

    await page.getByTestId('lesson-step-1').click();
    await page.waitForSelector('h1:has-text("AI小语，你好！")');

    // 3. Guided Stage: 1-tap Next Word, InlineWordCard (>=44px mobile targets), Dialogue & Chunk Recall Quiz
    await page.getByTestId('spotlight-next-word-btn').click();
    await checkLayoutInvariants(page, viewport, 'GuidedSpotlightNext', failures);

    const spotlightExampleToken = page
      .locator('[data-testid="spotlight-word-card"] span[role="button"][title^="Bấm để tra"]')
      .first();
    await spotlightExampleToken.click();
    const inlineCard = page.getByTestId('inline-word-lookup');
    await inlineCard.waitFor({ state: 'visible' });
    await checkLayoutInvariants(page, viewport, 'InlineWordCard', failures);
    await inlineCard.getByRole('button', { name: 'Đóng tra từ' }).click();
    await inlineCard.waitFor({ state: 'hidden' });

    await page.getByTestId('start-chunk-quiz-btn').click();
    await page.getByTestId('chunk-recall-quiz').waitFor({ state: 'visible' });
    await checkLayoutInvariants(page, viewport, 'ChunkRecallQuiz', failures);

    await page.getByTestId('guided-mode-dialogue').click();
    await checkLayoutInvariants(page, viewport, 'GuidedDialogue', failures);
    await page.getByTestId('guided-mode-vocab').click();

    // 4. On-demand Secondary Resource Tabs: vocab -> media -> grammar -> slides -> workbook
    await page.getByTestId('resource-tab-vocab').scrollIntoViewIfNeeded();
    await page.getByTestId('resource-tab-vocab').click();
    await page.getByTestId('lesson-vocab-list').waitFor({ state: 'visible' });
    await checkLayoutInvariants(page, viewport, 'ResourceVocabList', failures);
    await page.getByTestId('view-mode-flashcard').scrollIntoViewIfNeeded();
    await page.getByTestId('view-mode-flashcard').click();
    await checkLayoutInvariants(page, viewport, 'ResourceVocabFlashcards', failures);
    await page.getByTestId('view-mode-list').click();

    await page.getByTestId('resource-tab-media').click();
    const mediaPanel = page.getByTestId('lesson-media-panel');
    await mediaPanel.waitFor({ state: 'visible' });
    await mediaPanel.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);

    const openAudioBtn = mediaPanel.getByRole('button', { name: /Mở danh sách nghe/i });
    if (await openAudioBtn.isVisible().catch(() => false)) {
      await openAudioBtn.click();
      await page.waitForTimeout(250);
    }

    const mediaCounts = await page.evaluate(() => ({
      audioEls: document.querySelectorAll('[data-testid="lesson-media-panel"] audio').length,
    }));
    if (mediaCounts.audioEls === 0) {
      failures.push(`[${viewport.name}] [LessonMediaPanel] Expected >= 1 local <audio> element on Lesson 1, found 0.`);
    }
    await checkLayoutInvariants(page, viewport, 'ResourceMediaPanel', failures);

    await page.getByTestId('resource-tab-grammar').click();
    await page.getByTestId('lesson-note-input').waitFor({ state: 'visible' });
    await checkLayoutInvariants(page, viewport, 'ResourceGrammarNotes', failures);

    // 5. On-demand SlideDeckViewer + image verification + desktop slides/media screenshot
    await page.getByTestId('resource-tab-slides').click();
    const slideViewer = page.getByTestId('slide-deck-viewer');
    await slideViewer.waitFor({ state: 'visible' });
    await slideViewer.scrollIntoViewIfNeeded();
    await verifyVisibleSlideImages(page, viewport, 'SlideDeckViewer-Slide1', failures);
    await page.getByTestId('slide-next-btn').click();
    await verifyVisibleSlideImages(page, viewport, 'SlideDeckViewer-Slide2', failures);
    await checkLayoutInvariants(page, viewport, 'ResourceSlideDeck', failures);

    if (viewport.name === 'desktop-1280') {
      await slideViewer.scrollIntoViewIfNeeded();
      await page.waitForTimeout(200);
      await saveScreenshot(page, screenshotDir, 'desktop-1280-slides-and-media.png', savedScreenshots);
    }

    await page.getByTestId('resource-tab-workbook').click();
    await checkLayoutInvariants(page, viewport, 'ResourceWorkbook', failures);
    await page.getByTestId('resource-tab-workbook').click();

    // 6. Quick Lookup (Ctrl+K)
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'auto' }));
    await page.keyboard.press('Control+k');
    const lookupDialog = page.getByRole('dialog', { name: 'Tra cứu nhanh từ vựng HSK 1–3' });
    await lookupDialog.waitFor({ state: 'visible' });
    await lookupDialog.getByRole('searchbox').fill('nihao');
    await checkLayoutInvariants(page, viewport, 'QuickLookupModal', failures);
    await lookupDialog.getByRole('button', { name: 'Đóng tra cứu nhanh' }).click();
    await lookupDialog.waitFor({ state: 'hidden' });

    // 7. Tools Drawer + Secondary Tool Modals (Grammar & Writing)
    await page.getByTestId('tools-drawer-btn').click();
    const drawer = page.getByRole('dialog', { name: 'Tiện ích học tập' });
    await drawer.waitFor({ state: 'visible' });
    await checkLayoutInvariants(page, viewport, 'ToolsDrawer', failures);

    if (viewport.name === 'desktop-1280') {
      await saveScreenshot(page, screenshotDir, 'desktop-1280-tools-drawer.png', savedScreenshots);
    }

    // Open Grammar Basics Modal from Tools Drawer
    await drawer.getByTestId('tool-btn-grammar').click();
    await drawer.waitFor({ state: 'hidden' });
    const grammarModal = page.getByTestId('secondary-tool-modal');
    await grammarModal.waitFor({ state: 'visible' });
    await checkLayoutInvariants(page, viewport, 'GrammarToolModal', failures);
    await grammarModal.getByTestId('close-tool-modal-btn').click();
    await grammarModal.waitFor({ state: 'hidden' });

    // Open Secondary Tool (Tập viết) from Tools Drawer -> close preserves Lesson 1
    await page.getByTestId('tools-drawer-btn').click();
    await drawer.waitFor({ state: 'visible' });
    await drawer.getByTestId('tool-btn-writing').click();
    const toolModal = page.getByTestId('secondary-tool-modal');
    await toolModal.waitFor({ state: 'visible' });
    await page.waitForSelector('[data-testid="custom-hanzi-input"]');
    await checkLayoutInvariants(page, viewport, 'WritingToolModal', failures);
    await toolModal.getByTestId('close-tool-modal-btn').click();
    await toolModal.waitFor({ state: 'hidden' });
    await page.waitForSelector('h1:has-text("AI小语，你好！")');

    if (consoleErrors.length > 0) {
      for (const err of consoleErrors) {
        failures.push(`[${viewport.name}] console.error: ${err}`);
      }
    }
    if (pageErrors.length > 0) {
      for (const err of pageErrors) {
        failures.push(`[${viewport.name}] pageerror: ${err}`);
      }
    }
    if (httpErrors.length > 0) {
      for (const err of httpErrors) {
        failures.push(`[${viewport.name}] HTTP >= 400: ${err}`);
      }
    }
  } finally {
    await context.close();
  }
}

async function main() {
  const executablePath = findBrowserExecutable();
  const screenshotDir = resolveScreenshotDir();
  await runBuildIfNeeded();

  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}/`;

  const viteBin = path.join(ROOT_DIR, 'node_modules', 'vite', 'bin', 'vite.js');
  const previewProc = spawn(
    process.execPath,
    [viteBin, 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'],
    {
      cwd: ROOT_DIR,
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  );

  let browser;
  const failures = [];
  const savedScreenshots = [];

  try {
    await waitForServer(baseUrl, 15000);
    browser = await chromium.launch({
      executablePath,
      headless: true,
      args: ['--no-sandbox', '--disable-gpu'],
    });

    for (const viewport of VIEWPORTS) {
      console.log(`Auditing viewport ${viewport.name} (${viewport.width}x${viewport.height})...`);
      await auditViewport(browser, baseUrl, viewport, failures, screenshotDir, savedScreenshots);
    }
  } finally {
    if (browser) {
      await browser.close();
    }
    previewProc.kill('SIGTERM');
    await new Promise((resolve) => {
      const timer = setTimeout(() => {
        try {
          previewProc.kill('SIGKILL');
        } catch {
          // Ignore
        }
        resolve();
      }, 2000);
      previewProc.once('exit', () => {
        clearTimeout(timer);
        resolve();
      });
    });
  }

  if (savedScreenshots.length > 0) {
    console.log('\nSaved UI Audit screenshots:');
    for (const s of savedScreenshots) {
      console.log(`  - ${s}`);
    }
  }

  if (failures.length > 0) {
    console.error('\nUI Audit FAILED with issues:');
    for (const f of failures) {
      console.error(`  - ${f}`);
    }
    process.exitCode = 1;
  } else {
    console.log('\nUI Audit PASSED across all viewports (320x568, 390x844, 1280x800) with 0 overflow, 0 undersized mobile targets, 0 HTTP>=400, 0 broken images, and 0 console/page errors.');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
