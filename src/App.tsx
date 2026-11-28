import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { characters, profile, techStack, type CharacterId } from './data/content';
import { hasWebGL, loadChoice, saveChoice } from './shared';
import Loader from './ui/Loader';
import Picker from './ui/Picker';
import { About, Contact, Hero, Projects } from './ui/Sections';
import { SECTION_IDS, useScrollPose } from './ui/useScrollPose';

const Scene = lazy(() => import('./three/Scene'));
const webgl = hasWebGL();
const LINKS = [
  ['home', 'Home'],
  ['about', 'About'],
  ['projects', 'Projects'],
  ['contact', 'Contact'],
] as const;

export default function App() {
  const [selected, setSelected] = useState<CharacterId>(loadChoice);
  const [ready, setReady] = useState(!webgl);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(true);
  const [current, setCurrent] = useState(SECTION_IDS[0]);
  const [menu, setMenu] = useState(false);

  useScrollPose(setActive, setCurrent);

  useEffect(() => {
    const accent = characters.find((c) => c.id === selected)!.accent;
    document.documentElement.style.setProperty('--accent', accent);
    saveChoice(selected);
  }, [selected]);

  useEffect(() => {
    document.body.classList.toggle('is-ready', ready);
  }, [ready]);

  const onReady = useCallback(() => setReady(true), []);

  return (
    <>
      <a className="skip" href="#about">Skip to content</a>
      <Loader ready={ready} progress={progress} />
      {webgl && (
        <Suspense fallback={null}>
          <Scene selected={selected} active={active} onReady={onReady} onBusy={setBusy} onProgress={setProgress} />
        </Suspense>
      )}

      <header className="nav">
        <a className="brand" href="#home" aria-label={`${profile.name}, back to top`}>
          Nawfal<i>.</i>
        </a>
        <button
          type="button"
          className="burger"
          aria-expanded={menu}
          aria-controls="menu"
          aria-label={menu ? 'Close menu' : 'Open menu'}
          onClick={() => setMenu((m) => !m)}
        >
          <span />
          <span />
        </button>
        <nav id="menu" data-open={menu} aria-label="Main">
          <ul>
            {LINKS.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} aria-current={current === id ? 'true' : undefined} onClick={() => setMenu(false)}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <Picker selected={selected} busy={busy} onSelect={setSelected} />
      </header>

      <main>
        <Hero />
        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            {[0, 1].map((n) =>
              [...profile.roles, ...techStack.map((t) => t.name)].map((w) => <span key={`${n}-${w}`}>{w}</span>),
            )}
          </div>
        </div>
        <About />
        <Projects />
        <Contact />
      </main>
    </>
  );
}
