export type SfxType =
  | 'click'
  | 'correct'
  | 'wrong'
  | 'combo'
  | 'slash'
  | 'hit'
  | 'harvest'
  | 'victory';

let audioCtx: AudioContext | null = null;
let enabled = true;

export function setSfxEnabled(val: boolean): void {
  enabled = val;
}

function getCtx(): AudioContext | null {
  if (!enabled || typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone(
  ctx: AudioContext,
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.14,
  delay = 0
): void {
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playSfx(kind: SfxType): void {
  const ctx = getCtx();
  if (!ctx) return;
  switch (kind) {
    case 'click':
      tone(ctx, 560, 0.06, 'triangle', 0.08);
      break;
    case 'correct':
      tone(ctx, 523.25, 0.12, 'triangle', 0.14, 0);
      tone(ctx, 659.25, 0.16, 'triangle', 0.15, 0.08);
      break;
    case 'wrong':
      tone(ctx, 220, 0.15, 'sawtooth', 0.1, 0);
      tone(ctx, 170, 0.22, 'sawtooth', 0.1, 0.1);
      break;
    case 'combo':
      tone(ctx, 523.25, 0.1, 'triangle', 0.14, 0);
      tone(ctx, 659.25, 0.1, 'triangle', 0.14, 0.07);
      tone(ctx, 783.99, 0.14, 'triangle', 0.16, 0.14);
      tone(ctx, 1046.5, 0.22, 'sine', 0.16, 0.21);
      break;
    case 'slash': {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.12);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
      break;
    }
    case 'hit':
      tone(ctx, 140, 0.14, 'square', 0.15, 0);
      tone(ctx, 90, 0.18, 'sawtooth', 0.12, 0.05);
      break;
    case 'harvest':
      tone(ctx, 587.33, 0.1, 'sine', 0.14, 0);
      tone(ctx, 880, 0.18, 'sine', 0.16, 0.09);
      break;
    case 'victory':
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) =>
        tone(ctx, f, 0.24, 'triangle', 0.16, idx * 0.1)
      );
      break;
  }
}
