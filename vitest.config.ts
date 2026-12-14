import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

function scanSyncedMediaPaths(): string[] {
  const publicDir = path.resolve(process.cwd(), 'public');
  const mediaDir = path.join(publicDir, 'media', 'hsk1');
  if (!fs.existsSync(mediaDir)) return [];

  const found: string[] = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else {
        found.push('/' + path.relative(publicDir, full).split(path.sep).join('/'));
      }
    }
  };
  walk(mediaDir);
  found.sort();
  return found;
}

export default defineConfig({
  plugins: [react()],
  define: {
    __SYNCED_LOCAL_MEDIA_PATHS__: JSON.stringify(scanSyncedMediaPaths()),
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
});
