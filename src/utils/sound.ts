// Web Audio API Synthesizer for NEXUS Tactical HUD & Simulation Audio

type NexusSound =
  | 'ui'
  | 'confirm'
  | 'hit'
  | 'crit'
  | 'alert'
  | 'levelup'
  | 'promotion'
  | 'unlock'
  | 'purchase';

let ctx: AudioContext | null = null;
let bgOscs: OscillatorNode[] = [];
let bgGain: GainNode | null = null;

function getAudio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) ctx = new AudioCtx();
  }
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

export function playNexusSound(
  type: NexusSound,
  soundEnabled: boolean,
  uiSoundEnabled = true
): void {
  if (!soundEnabled) return;
  if (type === 'ui' && !uiSoundEnabled) return;

  const audio = getAudio();
  if (!audio) return;
  const now = audio.currentTime;

  const tone = (
    f0: number,
    f1: number,
    dur: number,
    wave: OscillatorType = 'sine',
    vol = 0.06,
    delay = 0
  ) => {
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = wave;
    o.frequency.setValueAtTime(f0, now + delay);
    o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), now + delay + dur);
    g.gain.setValueAtTime(0.001, now + delay);
    g.gain.linearRampToValueAtTime(vol, now + delay + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
    o.connect(g);
    g.connect(audio.destination);
    o.start(now + delay);
    o.stop(now + delay + dur + 0.02);
  };

  switch (type) {
    case 'ui':
      tone(880, 1120, 0.045, 'sine', 0.03);
      break;
    case 'confirm':
      tone(660, 990, 0.09, 'triangle', 0.05);
      break;
    case 'hit':
      tone(320, 120, 0.12, 'sawtooth', 0.06);
      break;
    case 'crit':
      tone(440, 880, 0.12, 'sawtooth', 0.07);
      tone(880, 1320, 0.14, 'triangle', 0.06, 0.05);
      break;
    case 'alert':
      tone(240, 150, 0.18, 'square', 0.05);
      break;
    case 'purchase':
      tone(740, 987, 0.09, 'sine', 0.05);
      tone(987, 1480, 0.14, 'sine', 0.05, 0.07);
      break;
    case 'unlock':
      tone(523, 784, 0.12, 'triangle', 0.06);
      tone(784, 1046, 0.2, 'triangle', 0.06, 0.1);
      break;
    case 'levelup':
    case 'promotion':
      tone(440, 440, 0.1, 'triangle', 0.07, 0);
      tone(587, 587, 0.1, 'triangle', 0.07, 0.09);
      tone(880, 1174, 0.32, 'triangle', 0.08, 0.18);
      break;
  }
}

export function setTacticalMusic(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  if (!enabled) {
    if (bgGain && ctx) {
      bgGain.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
    }
    setTimeout(() => {
      bgOscs.forEach((o) => {
        try {
          o.stop();
        } catch {
          // ignore
        }
      });
      bgOscs = [];
      bgGain = null;
    }, 300);
    return;
  }
  if (bgOscs.length > 0) return;
  const audio = getAudio();
  if (!audio) return;

  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.0001, audio.currentTime);
  gain.gain.linearRampToValueAtTime(0.014, audio.currentTime + 1.0);
  gain.connect(audio.destination);
  bgGain = gain;

  // Low ambient orbital command hum
  [98.0, 146.83, 220.0].forEach((freq) => {
    const o = audio.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq, audio.currentTime);
    o.connect(gain);
    o.start();
    bgOscs.push(o);
  });
}
