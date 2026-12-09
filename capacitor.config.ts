import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.dutch25.hanvietlearn',
  appName: 'HánNgữ Studio',
  webDir: 'dist',
  server: {
    url: 'https://hanviet-learn.vercel.app',
  },
  ios: {
    contentInset: 'automatic',
  },
};

export default config;
