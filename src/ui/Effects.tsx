import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { reducedMotion } from '../shared';
import { installUiSounds, sfx } from '../sound';

/** Scroll progress line and UI sounds (always) plus gold cursor ring and magnetic buttons (mouse + motion allowed only). */
export default function Effects() {
  const ring = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const offSounds = installUiSounds();
    let lastY = root.scrollTop;
    let lastT = performance.now();
    let travel = 0;
    let lastWhoosh = 0;
    const onScroll = () => {
      const y = root.scrollTop;
      bar.current!.style.transform = `scaleX(${y / Math.max(1, root.scrollHeight - root.clientHeight)})`;
      // One swoosh per ~260px of travel (at most every 600 ms), louder the faster the scroll.
      const now = performance.now();
      const dy = y - lastY;
      travel = Math.sign(dy) === Math.sign(travel) ? travel + dy : dy;
      if (Math.abs(travel) > 260 && now - lastWhoosh > 600) {
        sfx.whoosh(travel > 0 ? 'down' : 'up', Math.min(1, Math.abs(dy) / Math.max(1, now - lastT) / 3));
        travel = 0;
        lastWhoosh = now;
      }
      lastY = y;
      lastT = now;
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    const cleanup = () => {
      offSounds();
      removeEventListener('scroll', onScroll);
    };
    if (reducedMotion() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return cleanup;

    const el = ring.current!;
    const qx = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3' });
    const qy = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3' });
    let magnet: HTMLElement | null = null;
    const release = () => {
      if (magnet) gsap.to(magnet, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' });
      magnet = null;
    };
    const move = (e: PointerEvent) => {
      el.dataset.on = 'true';
      qx(e.clientX);
      qy(e.clientY);
      const t = e.target as Element;
      el.dataset.hover = String(!!t.closest('a, button, [role=radio], input, textarea'));
      const b = t.closest<HTMLElement>('.btn');
      if (b !== magnet) release();
      if (b) {
        magnet = b;
        const r = b.getBoundingClientRect();
        gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.28, y: (e.clientY - r.top - r.height / 2) * 0.4, duration: 0.3 });
      }
    };
    const leave = () => {
      el.dataset.on = 'false';
      release();
    };
    addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    return () => {
      cleanup();
      removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <>
      <div ref={bar} className="progress" aria-hidden="true" />
      <div ref={ring} className="cursor" aria-hidden="true" />
    </>
  );
}
