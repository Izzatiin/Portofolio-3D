import { useEffect, useState } from 'react';
import { useProgress } from '@react-three/drei';

export default function Loader({ ready }: { ready: boolean }) {
  const { progress } = useProgress();
  const [gone, setGone] = useState(false);
  const pct = ready ? 100 : Math.min(99, Math.round(progress));

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => setGone(true), 700);
    return () => clearTimeout(t);
  }, [ready]);

  if (gone) return null;
  return (
    <div className="loader" data-done={ready} role="progressbar" aria-label="Loading 3D scene" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <p className="loader-num">{pct}<span>%</span></p>
      <div className="loader-bar"><i style={{ transform: `scaleX(${pct / 100})` }} /></div>
      <p className="loader-text">Loading 3D scene</p>
    </div>
  );
}
