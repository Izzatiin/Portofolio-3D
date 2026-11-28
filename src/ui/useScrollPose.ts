import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { bus, pose } from '../shared';

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Pose = { x: number; y: number; h: number };
// x, y: fraction of half the viewport (0 = centre). h: character height as fraction of viewport height.
const DESKTOP: Record<string, Pose> = {
  home: { x: 0.56, y: -0.04, h: 0.74 },
  about: { x: -0.58, y: -0.06, h: 0.62 },
  projects: { x: 0.68, y: -0.08, h: 0.52 },
  contact: { x: 0.64, y: -0.04, h: 0.68 },
};
const PHONE_HOME: Pose = { x: 0, y: 0.4, h: 0.32 };
export const SECTION_IDS = ['home', 'about', 'projects', 'contact'];

export function useScrollPose(setActive: (v: boolean) => void, setCurrent: (id: string) => void) {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add(
      { desktop: '(min-width: 821px)', phone: '(max-width: 820px)', calm: '(prefers-reduced-motion: reduce)' },
      (ctx) => {
        const { phone, calm } = ctx.conditions as { phone: boolean; calm: boolean };
        const scrub = calm ? true : 0.8;
        setActive(true);

        if (phone) {
          Object.assign(pose, PHONE_HOME);
          gsap.to(pose, {
            y: 1.6,
            ease: 'none',
            scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub },
          });
          ScrollTrigger.create({
            trigger: '#about',
            start: 'top top',
            onEnter: () => setActive(false),
            onLeaveBack: () => setActive(true),
          });
        } else {
          Object.assign(pose, DESKTOP.home);
          for (let i = 1; i < SECTION_IDS.length; i++) {
            gsap.fromTo(pose, { ...DESKTOP[SECTION_IDS[i - 1]] }, {
              ...DESKTOP[SECTION_IDS[i]],
              ease: 'none',
              immediateRender: false,
              scrollTrigger: { trigger: `#${SECTION_IDS[i]}`, start: 'top bottom', end: 'top 25%', scrub },
            });
          }
          if (!calm) ScrollTrigger.create({ trigger: '#contact', start: 'top 55%', onEnter: () => bus.fire('extra') });
        }

        if (!calm) {
          gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
            const heading = el.tagName === 'H2';
            gsap.from(el, {
              y: heading ? 70 : 36,
              opacity: 0,
              ...(heading ? { clipPath: 'inset(0 0 100% 0)' } : {}),
              duration: heading ? 1.2 : 0.9,
              ease: 'power3.out',
              scrollTrigger: { trigger: el, start: 'top 90%', once: true },
            });
          });
          gsap.utils.toArray<HTMLElement>('.about figure img, .project img').forEach((el) => {
            gsap.fromTo(el, { yPercent: -7 }, {
              yPercent: 7,
              ease: 'none',
              scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
            });
          });
        }
      },
    );

    SECTION_IDS.forEach((id) =>
      ScrollTrigger.create({
        trigger: `#${id}`,
        start: 'top 50%',
        end: 'bottom 50%',
        onToggle: (self) => self.isActive && setCurrent(id),
      }),
    );

    return () => mm.revert();
  }, []);
}
