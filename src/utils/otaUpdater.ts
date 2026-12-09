import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { CapacitorUpdater } from '@capgo/capacitor-updater';

const OTA_MANIFEST_URL =
  'https://github.com/dutch25/hanviet-learn/releases/download/latest-ipa/ota-manifest.json';
const OTA_VERSION_KEY = 'hanngu_ota_version';

interface OtaManifest {
  version: string;
  url: string;
}

export async function initOtaUpdater(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await CapacitorUpdater.notifyAppReady();
  } catch {
    // Ignore if running in browser or plugin unavailable
  }
}

export async function checkAndApplyOtaUpdate(): Promise<'updated' | 'latest' | 'web' | 'error'> {
  if (!Capacitor.isNativePlatform()) {
    window.location.reload();
    return 'web';
  }

  try {
    let manifest: OtaManifest | null = null;
    try {
      const res = await CapacitorHttp.get({
        url: `${OTA_MANIFEST_URL}?t=${Date.now()}`,
        headers: { Accept: 'application/json' },
      });
      if (res.status >= 200 && res.status < 300) {
        manifest = (typeof res.data === 'string' ? JSON.parse(res.data) : res.data) as OtaManifest;
      }
    } catch {
      // Fallback to fetch if CapacitorHttp fails
    }

    if (!manifest) {
      const res = await fetch(`${OTA_MANIFEST_URL}?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return 'error';
      manifest = (await res.json()) as OtaManifest;
    }

    if (!manifest?.version || !manifest?.url) return 'error';

    const currentVersion = localStorage.getItem(OTA_VERSION_KEY);
    if (currentVersion === manifest.version) {
      return 'latest';
    }

    const bundle = await CapacitorUpdater.download({
      url: manifest.url,
      version: manifest.version,
    });
    localStorage.setItem(OTA_VERSION_KEY, manifest.version);
    await CapacitorUpdater.set(bundle);
    return 'updated';
  } catch {
    return 'error';
  }
}
