let audioCtx: AudioContext | null = null;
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

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freqStart: number,
  freqEnd: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'sine',
  peakGain = 0.075,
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
  gain.gain.linearRampToValueAtTime(peakGain, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);

  osc.start(t0);
  osc.stop(t0 + duration + 0.01);
}

/**
 * Plays a gentle offline Web Audio API sound effect:
 * - 'correct': Crisp Duolingo-like C6 -> E6 soft ping
 * - 'wrong': Soft low thud
 * - 'complete': Celebratory 3-note chime (C5 -> E5 -> G5)
 * - 'tap': Subtle UI click
 */
export function playFeedbackSound(type: 'correct' | 'wrong' | 'complete' | 'tap'): void {
  if (!isSfxEnabled()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    if (type === 'correct') {
      // Gentle two-note ping (C6 -> E6)
      playTone(ctx, 1046.5, 1046.5, 0, 0.14, 'sine', 0.065);
      playTone(ctx, 1318.5, 1318.5, 0.075, 0.22, 'sine', 0.07);
    } else if (type === 'complete') {
      playTone(ctx, 523.25, 523.25, 0, 0.16, 'sine', 0.065);
      playTone(ctx, 659.25, 659.25, 0.09, 0.16, 'sine', 0.065);
      playTone(ctx, 783.99, 1046.5, 0.18, 0.34, 'sine', 0.075);
    } else if (type === 'tap') {
      playTone(ctx, 640, 480, 0, 0.045, 'sine', 0.03);
    } else {
      playTone(ctx, 230, 165, 0, 0.18, 'triangle', 0.07);
    }
  } catch {
    // Ignore if audio context is blocked
  }
}
