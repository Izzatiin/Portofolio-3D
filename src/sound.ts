/**
 * UI sound effects synthesized with Web Audio (no audio files to download or license).
 * Browsers only allow audio after a click, tap or key press, so nothing plays before the first one.
 */
const KEY = 'portfolio.sound';
let ctx: AudioContext | null = null;
let out: GainNode;
let noise: AudioBuffer;
let on = (() => {
  try {
    return localStorage.getItem(KEY) !== '0';
  } catch {
    return true;
  }
})();

export const soundOn = () => on;
export function setSoundOn(v: boolean) {
  on = v;
  try {
    localStorage.setItem(KEY, v ? '1' : '0');
  } catch {
    /* private mode: setting just won't persist */
  }
}

function unlock() {
  if (!ctx) {
    ctx = new AudioContext();
    out = ctx.createGain();
    out.gain.value = 0.5;
    out.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') void ctx.resume();
}

/** Runs fn once audio is running; the first gesture's resume() is async, so wait for it instead of dropping the sound. */
function play(fn: (c: AudioContext) => void) {
  if (!on || !ctx) return;
  const c = ctx;
  if (c.state === 'running') fn(c);
  else void c.resume().then(() => fn(c));
}

function tone(c: AudioContext, freq: number, start: number, dur: number, vol: number) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'sine';
  o.frequency.value = freq;
  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(vol, start + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g).connect(out);
  o.start(start);
  o.stop(start + dur + 0.02);
}

export const sfx = {
  /** Short glassy tick for buttons and links. */
  click() {
    play((c) => {
      const t = c.currentTime;
      tone(c, 1318, t, 0.12, 0.22);
      tone(c, 2637, t, 0.06, 0.06);
    });
  },
  /** Two-note rising chime for a character switch. */
  chime() {
    play((c) => {
      const t = c.currentTime;
      tone(c, 659, t, 0.55, 0.18);
      tone(c, 988, t + 0.09, 0.7, 0.16);
      tone(c, 1976, t + 0.09, 0.3, 0.03);
    });
  },
  /** Filtered-noise swoosh; the sweep rises when scrolling up and falls when scrolling down. */
  whoosh(dir: 'up' | 'down', strength: number) {
    play((c) => {
      const t = c.currentTime;
      const src = c.createBufferSource();
      src.buffer = noise;
      const f = c.createBiquadFilter();
      f.type = 'bandpass';
      f.Q.value = 1.1;
      const [a, b] = dir === 'down' ? [1900, 450] : [450, 1900];
      f.frequency.setValueAtTime(a, t);
      f.frequency.exponentialRampToValueAtTime(b, t + 0.38);
      const g = c.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.06 + 0.16 * strength, t + 0.07);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      src.connect(f).connect(g).connect(out);
      src.start(t, Math.random() * 0.5);
      src.stop(t + 0.5);
    });
  },
};

/** Unlock audio on the first gesture and give every link/button a click sound. Returns a cleanup. */
export function installUiSounds() {
  const gesture = () => unlock();
  const click = (e: MouseEvent) => {
    const t = (e.target as Element).closest('a, button');
    // Radios chime on change instead; the toggle sounds itself once it is switched on.
    if (t && !t.matches('[role=radio], .sound-toggle')) sfx.click();
  };
  addEventListener('pointerdown', gesture, true);
  addEventListener('keydown', gesture, true);
  addEventListener('click', click, true);
  return () => {
    removeEventListener('pointerdown', gesture, true);
    removeEventListener('keydown', gesture, true);
    removeEventListener('click', click, true);
  };
}
