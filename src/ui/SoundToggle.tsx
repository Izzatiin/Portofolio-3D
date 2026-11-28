import { useState } from 'react';
import { setSoundOn, sfx, soundOn } from '../sound';

export default function SoundToggle() {
  const [on, setOn] = useState(soundOn);
  return (
    <button
      type="button"
      className="sound-toggle"
      aria-pressed={on}
      aria-label="Sound effects"
      onClick={() => {
        setSoundOn(!on);
        setOn(!on);
        if (!on) sfx.click();
      }}
    >
      <span className="bars" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span className="sound-label" aria-hidden="true">
        {on ? 'Sound' : 'Muted'}
      </span>
    </button>
  );
}
