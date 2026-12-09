let audioCtx: AudioContext | null = null;
let unlockBound = false;
const SFX_STORAGE_KEY = 'hanngu_sfx_enabled';

export function isSfxEnabled(): boolean {
  try {
    return localStorage.getItem(SFX_STORAGE_KEY) !== 'false';
  } catch {
    return true;
  }
}

export function setSfxEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(SFX_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage error
  }
}

function getOrCreateAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  bindIosAudioUnlock();
  return audioCtx;
}

function bindIosAudioUnlock(): void {
  if (unlockBound || typeof window === 'undefined') return;
  unlockBound = true;
  const unlock = () => {
    if (!audioCtx) return;
    if (audioCtx.state !== 'running' && typeof audioCtx.resume === 'function') {
      void audioCtx
        .resume()
        .then(() => {
          if (!audioCtx || typeof audioCtx.createBuffer !== 'function') return;
          const buf = audioCtx.createBuffer(1, 1, 22050);
          const src = audioCtx.createBufferSource();
          src.buffer = buf;
          src.connect(audioCtx.destination);
          src.start(0);
        })
        .catch(() => {});
    }
  };
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('touchstart', unlock, { passive: true });
}

function playTone(
  ctx: AudioContext,
  freqStart: number,
  freqEnd: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'sine',
  peakGain = 0.18,
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);

  const t0 = ctx.currentTime + startOffset;
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, t0);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(freqEnd, t0 + duration * 0.65);
  }
  gain.gain.setValueAtTime(0.001, t0);
  gain.gain.linearRampToValueAtTime(peakGain, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);

  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

/**
 * Plays an offline Web Audio API sound effect safely on iOS Safari/WKWebView & Web.
 * Awaits AudioContext.resume() when suspended/interrupted before scheduling tones.
 */
export function playFeedbackSound(type: 'correct' | 'wrong' | 'complete' | 'tap'): void {
  if (!isSfxEnabled()) return;
  try {
    const ctx = getOrCreateAudioContext();
    if (!ctx) return;

    const trigger = () => {
      if (type === 'correct') {
        playTone(ctx, 1046.5, 1046.5, 0, 0.14, 'sine', 0.18);
        playTone(ctx, 1318.5, 1318.5, 0.08, 0.24, 'sine', 0.2);
      } else if (type === 'complete') {
        playTone(ctx, 523.25, 523.25, 0, 0.15, 'sine', 0.16);
        playTone(ctx, 659.25, 659.25, 0.09, 0.16, 'sine', 0.18);
        playTone(ctx, 783.99, 1046.5, 0.18, 0.34, 'sine', 0.2);
      } else if (type === 'tap') {
        playTone(ctx, 680, 500, 0, 0.045, 'sine', 0.08);
      } else {
        playTone(ctx, 230, 160, 0, 0.2, 'triangle', 0.18);
      }
    };

    if (ctx.state !== 'running' && typeof ctx.resume === 'function') {
      void ctx.resume().then(trigger).catch(() => {});
    } else {
      trigger();
    }
  } catch {
    // Ignore if audio context is blocked
  }
}
