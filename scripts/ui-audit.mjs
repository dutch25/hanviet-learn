import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { chromium } from 'playwright-core';

const ROOT_DIR = process.cwd();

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
      // Check height >= 43.5px (accounting for subpixel rounding on 44px min-height)
      // Separate visible text from aria-label/title so icon-only buttons with aria-label also enforce width >= 43.5px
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

    return { scrollWidth, innerWidth, smallControls };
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
}

async function navigateViaNav(page, viewport, labelRegex) {
  if (viewport.isMobile) {
    // Check bottom nav first
    const bottomNav = page.getByRole('navigation', { name: 'Điều hướng nhanh' });
    const bottomBtn = bottomNav.getByRole('button', { name: labelRegex });
    if ((await bottomBtn.count()) > 0 && (await bottomBtn.first().isVisible())) {
      await bottomBtn.first().click();
      return;
    }
    // Otherwise open mobile drawer
    await page.getByRole('button', { name: 'Mở menu điều hướng' }).click();
    const drawer = page.getByRole('dialog', { name: 'Menu điều hướng' });
    await drawer.waitFor({ state: 'visible' });
    await drawer.getByRole('button', { name: labelRegex }).click();
    await drawer.waitFor({ state: 'hidden' });
  } else {
    const sidebarNav = page.getByRole('navigation', { name: 'Menu chính' });
    await sidebarNav.getByRole('button', { name: labelRegex }).click();
  }
}

async function auditViewport(browser, baseUrl, viewport, failures) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
  });
  const page = await context.newPage();

  const consoleErrors = [];
  const pageErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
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

  // Block Google Fonts external requests cleanly or fulfill empty CSS so offline audit never stalls
  await page.route('https://fonts.googleapis.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' }),
  );
  await page.route('https://fonts.gstatic.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'font/woff2', body: '' }),
  );

  try {
    await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('h2', { timeout: 10000 });
    await checkLayoutInvariants(page, viewport, 'Dashboard', failures);

    // QuickLookupModal
    await page.getByRole('button', { name: 'Tra cứu nhanh' }).click();
    const lookupDialog = page.getByRole('dialog', { name: 'Tra cứu nhanh từ vựng HSK 1–3' });
    await lookupDialog.waitFor({ state: 'visible' });
    await lookupDialog.getByRole('searchbox').fill('nihao');
    await checkLayoutInvariants(page, viewport, 'QuickLookupModal', failures);
    await lookupDialog.getByRole('button', { name: 'Đóng tra cứu nhanh' }).click();
    await lookupDialog.waitFor({ state: 'hidden' });

    // Mobile Drawer open/close check
    if (viewport.isMobile) {
      await page.getByRole('button', { name: 'Mở menu điều hướng' }).click();
      const drawer = page.getByRole('dialog', { name: 'Menu điều hướng' });
      await drawer.waitFor({ state: 'visible' });
      await checkLayoutInvariants(page, viewport, 'MobileDrawer', failures);
      await page.keyboard.press('Escape');
      await drawer.waitFor({ state: 'hidden' });
    }

    // Lessons -> Lesson Detail -> Writing -> BackBar
    await navigateViaNav(page, viewport, /Khóa học/i);
    await page.waitForSelector('[data-testid="level-progress-banner"]');
    await checkLayoutInvariants(page, viewport, 'LessonsCatalog', failures);

    await page.getByRole('button', { name: /Vào học/i }).first().click();
    await page.waitForSelector('[data-testid="lesson-vocab-list"]');
    await checkLayoutInvariants(page, viewport, 'LessonDetail', failures);

    await page
      .locator('[data-testid="lesson-vocab-row"]')
      .first()
      .getByRole('button', { name: /Tập viết/i })
      .click();
    await page.waitForSelector('[data-testid="custom-hanzi-input"]');
    await checkLayoutInvariants(page, viewport, 'WritingStudio', failures);

    await page.getByTestId('contextual-back-btn').click();
    await page.waitForSelector('[data-testid="lesson-vocab-list"]');

    // Reading
    await navigateViaNav(page, viewport, /Bài đọc/i);
    await page.waitForSelector('[data-testid="reading-card-read-hsk1-1"]');
    await checkLayoutInvariants(page, viewport, 'ReadingCatalog', failures);
    await page.getByTestId('reading-card-read-hsk1-1').click();
    await checkLayoutInvariants(page, viewport, 'ReadingPassage', failures);

    // Dictionary + Radicals
    await navigateViaNav(page, viewport, /Từ điển/i);
    await page.waitForSelector('[data-testid="dictionary-list"]');
    await page.getByRole('button', { name: /Tra bộ thủ/i }).click();
    await checkLayoutInvariants(page, viewport, 'Dictionary+Radicals', failures);

    // Pinyin
    await navigateViaNav(page, viewport, /Pinyin/i);
    await checkLayoutInvariants(page, viewport, 'PinyinToneLab', failures);
    await page.getByRole('button', { name: '23 Thanh mẫu' }).click();
    await checkLayoutInvariants(page, viewport, 'PinyinInitials', failures);

    // Practice + Cloze + Mistakes
    await navigateViaNav(page, viewport, /Ôn tập/i);
    await page.waitForSelector('[data-testid="practice-mode-cloze"]');
    await checkLayoutInvariants(page, viewport, 'PracticeSRS', failures);
    await page.getByTestId('practice-mode-cloze').click();
    await checkLayoutInvariants(page, viewport, 'PracticeCloze', failures);
    await page.getByTestId('practice-mode-mistakes').click();
    await checkLayoutInvariants(page, viewport, 'PracticeMistakes', failures);

    // Grammar
    await navigateViaNav(page, viewport, /Từ loại & Cấu trúc câu/i);
    await checkLayoutInvariants(page, viewport, 'GrammarBasicsView', failures);

    // HSK Mock Test
    await navigateViaNav(page, viewport, /Thi thử HSK/i);
    await checkLayoutInvariants(page, viewport, 'HskMockTestCatalog', failures);
    await page.getByRole('button', { name: /Bắt đầu thi thử/i }).first().click();
    await page.waitForSelector('[data-testid="hsk-countdown-timer"]');
    await checkLayoutInvariants(page, viewport, 'HskMockTestActive', failures);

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
  } finally {
    await context.close();
  }
}

async function main() {
  const executablePath = findBrowserExecutable();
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

  try {
    await waitForServer(baseUrl, 15000);
    browser = await chromium.launch({
      executablePath,
      headless: true,
      args: ['--no-sandbox', '--disable-gpu'],
    });

    for (const viewport of VIEWPORTS) {
      console.log(`Auditing viewport ${viewport.name} (${viewport.width}x${viewport.height})...`);
      await auditViewport(browser, baseUrl, viewport, failures);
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

  if (failures.length > 0) {
    console.error('\nUI Audit FAILED with issues:');
    for (const f of failures) {
      console.error(`  - ${f}`);
    }
    process.exitCode = 1;
  } else {
    console.log('\nUI Audit PASSED across all viewports (320x568, 390x844, 1280x800) with 0 overflow, 0 undersized mobile targets, and 0 console/page errors.');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
