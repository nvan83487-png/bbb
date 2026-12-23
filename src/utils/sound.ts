let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  durationSec: number,
  type: OscillatorType = 'triangle',
  volume = 0.08,
  delaySec = 0,
  endFrequency?: number
) {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  if (endFrequency) {
    osc.frequency.exponentialRampToValueAtTime(endFrequency, now + durationSec);
  }

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

export function playMoveSound(muted: boolean) {
  if (muted) return;
  playTone(230, 0.08, 'triangle', 0.09, 0, 145);
}

export function playCaptureSound(muted: boolean) {
  if (muted) return;
  playTone(190, 0.09, 'sawtooth', 0.05, 0, 95);
  playTone(340, 0.07, 'triangle', 0.07, 0.02, 220);
}

export function playCastleSound(muted: boolean) {
  if (muted) return;
  // King step + Rook slide + crisp woody confirmation
  playTone(210, 0.08, 'triangle', 0.09, 0, 155);
  playTone(290, 0.1, 'triangle', 0.085, 0.085, 195);
  playTone(440, 0.14, 'sine', 0.045, 0.16, 520);
}

export function playEnPassantSound(muted: boolean) {
  if (muted) return;
  // Snappy sweeping capture distinct from standard captures
  playTone(480, 0.09, 'sine', 0.06, 0, 210);
  playTone(185, 0.08, 'sawtooth', 0.055, 0.05, 90);
  playTone(620, 0.08, 'triangle', 0.04, 0.11, 390);
}

export function playPromotionSound(muted: boolean) {
  if (muted) return;
  playTone(440, 0.1, 'triangle', 0.065, 0);
  playTone(554.37, 0.1, 'triangle', 0.065, 0.07);
  playTone(659.25, 0.12, 'triangle', 0.07, 0.14);
  playTone(880, 0.22, 'sine', 0.07, 0.21);
}

export function playCheckSound(muted: boolean) {
  if (muted) return;
  // Dramatic tension sting for check
  playTone(523.25, 0.13, 'sawtooth', 0.04, 0, 587.33);
  playTone(783.99, 0.18, 'sine', 0.07, 0.04, 740);
  playTone(1046.5, 0.22, 'triangle', 0.045, 0.11, 987.77);
}

export function playVictorySound(muted: boolean) {
  if (muted) return;
  playTone(523.25, 0.18, 'triangle', 0.07, 0);
  playTone(659.25, 0.18, 'triangle', 0.07, 0.12);
  playTone(783.99, 0.22, 'triangle', 0.08, 0.24);
  playTone(1046.5, 0.36, 'sine', 0.07, 0.38);
}

export function playDefeatSound(muted: boolean) {
  if (muted) return;
  playTone(392, 0.22, 'triangle', 0.06, 0);
  playTone(349.23, 0.24, 'triangle', 0.06, 0.18);
  playTone(293.66, 0.35, 'sine', 0.06, 0.36);
}

export function playGameEndSound(outcome: 'win' | 'draw' | 'loss' | 'lose', muted: boolean) {
  if (muted) return;
  if (outcome === 'win') {
    playVictorySound(muted);
  } else if (outcome === 'draw') {
    playTone(440, 0.18, 'triangle', 0.06, 0);
    playTone(440, 0.24, 'sine', 0.06, 0.16);
  } else {
    playDefeatSound(muted);
  }
}

