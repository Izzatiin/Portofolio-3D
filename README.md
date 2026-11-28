# Portofolio 3D

Interactive 3D portfolio: Vite, React, TypeScript, three, @react-three/fiber, drei, GSAP (ScrollTrigger).

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build into dist/
npm run models   # re-optimize character GLBs from tools-src/ (see CREDITS.md)
```

- Site content, social links and EmailJS config: `src/data/content.ts` (entries marked `TODO` are placeholders).
- Character choice is stored in `localStorage` (`portfolio.character`). Only the chosen model is downloaded.
- Respects `prefers-reduced-motion`; phones get a lower DPR, no environment map and a hero-only 3D scene.
