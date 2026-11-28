import { characters, type CharacterId } from './data/content';

/** Mutable values read every frame by the 3D scene; GSAP writes them, React never re-renders for them. */
export const pose = { x: 0.5, y: 0, h: 0.78 };
export const pointer = { x: 0, y: 0 };
export type Gesture = 'hello' | 'extra';
const listeners = new Set<(g: Gesture) => void>();
export const bus = {
  on: (fn: (g: Gesture) => void) => (listeners.add(fn), () => void listeners.delete(fn)),
  fire: (g: Gesture) => listeners.forEach((fn) => fn(g)),
};

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isPhone = () => matchMedia('(max-width: 820px)').matches;

const KEY = 'portfolio.character';
export function loadChoice(): CharacterId {
  try {
    const saved = localStorage.getItem(KEY);
    return characters.find((c) => c.id === saved)?.id ?? characters[0].id;
  } catch {
    return characters[0].id;
  }
}
export function saveChoice(id: CharacterId) {
  try {
    localStorage.setItem(KEY, id);
  } catch {
    /* private mode: choice just won't persist */
  }
}

export function hasWebGL() {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}
