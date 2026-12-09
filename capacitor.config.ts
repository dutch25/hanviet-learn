import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.dutch25.hanvietlearn',
  appName: 'HánNgữ Studio',
  webDir: 'dist',
  ios: {
    contentInset: 'automatic',
  },
  plugins: {
    CapacitorUpdater: {
      autoUpdate: false,
    },
  },
};

export default config;
