import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { CapacitorUpdater } from '@capgo/capacitor-updater';

const OTA_MANIFEST_URL =
  'https://github.com/dutch25/hanviet-learn/releases/download/latest-ipa/ota-manifest.json';
const OTA_VERSION_KEY = 'hanngu_ota_version';

interface OtaManifest {
  version: string;
  url: string;
  checksum?: string;
}

export async function initOtaUpdater(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await CapacitorUpdater.notifyAppReady();
  } catch {
    // Ignore if running in browser or plugin unavailable
  }
}

export interface OtaCheckResult {
  status: 'updated' | 'latest' | 'web' | 'error';
  detail?: string;
}

export async function checkAndApplyOtaUpdate(): Promise<OtaCheckResult> {
  if (!Capacitor.isNativePlatform()) {
    window.location.reload();
    return { status: 'web' };
  }

  try {
    let manifest: OtaManifest | null = null;
    let httpErr = '';
    try {
      const res = await CapacitorHttp.get({
        url: `${OTA_MANIFEST_URL}?t=${Date.now()}`,
        headers: { Accept: 'application/json' },
      });
      if (res.status >= 200 && res.status < 300) {
        manifest = (typeof res.data === 'string' ? JSON.parse(res.data) : res.data) as OtaManifest;
      } else {
        httpErr = `CapacitorHttp HTTP ${res.status}`;
      }
    } catch (e) {
      httpErr = `CapacitorHttp: ${e instanceof Error ? e.message : String(e)}`;
    }

    if (!manifest) {
      try {
        const res = await fetch(`${OTA_MANIFEST_URL}?t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) {
          return { status: 'error', detail: `${httpErr} | fetch HTTP ${res.status}` };
        }
        manifest = (await res.json()) as OtaManifest;
      } catch (e) {
        return {
          status: 'error',
          detail: `${httpErr} | fetch: ${e instanceof Error ? e.message : String(e)}`,
        };
      }
    }

    if (!manifest?.version || !manifest?.url) {
      return { status: 'error', detail: 'Manifest thiếu version hoặc url' };
    }

    const currentVersion = localStorage.getItem(OTA_VERSION_KEY);
    if (currentVersion === manifest.version) {
      return { status: 'latest', detail: `v${manifest.version}` };
    }

    const bundle = await CapacitorUpdater.download({
      url: manifest.url,
      version: manifest.version,
      ...(manifest.checksum ? { checksum: manifest.checksum } : {}),
    });
    localStorage.setItem(OTA_VERSION_KEY, manifest.version);
    await CapacitorUpdater.set(bundle);
    return { status: 'updated', detail: `v${manifest.version}` };
  } catch (e) {
    return {
      status: 'error',
      detail: `Download/Set: ${e instanceof Error ? e.message : String(e)}`,
    };
  }
}
