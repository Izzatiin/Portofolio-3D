import { useRef, type KeyboardEvent } from 'react';
import { characters, type CharacterId } from '../data/content';

type Props = { selected: CharacterId; busy: boolean; onSelect: (id: CharacterId) => void };

export default function Picker({ selected, busy, onSelect }: Props) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = characters.find((c) => c.id === selected)!;

  const onKey = (e: KeyboardEvent, i: number) => {
    const n = characters.length;
    const next =
      e.key === 'ArrowRight' || e.key === 'ArrowDown' ? (i + 1) % n
      : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? (i - 1 + n) % n
      : e.key === 'Home' ? 0
      : e.key === 'End' ? n - 1
      : -1;
    if (next < 0) return;
    e.preventDefault();
    onSelect(characters[next].id);
    refs.current[next]?.focus();
  };

  return (
    <div className="picker">
      <span className="picker-label" id="picker-label">
        Character <b>{current.label}</b>
      </span>
      <div role="radiogroup" aria-labelledby="picker-label" aria-busy={busy} className="picker-row">
        {characters.map((c, i) => {
          const on = c.id === selected;
          return (
            <button
              key={c.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={`Choose character: ${c.label}`}
              tabIndex={on ? 0 : -1}
              className="swatch"
              data-on={on}
              style={{ ['--swatch' as string]: c.accent }}
              onClick={() => onSelect(c.id)}
              onKeyDown={(e) => onKey(e, i)}
            >
              <span aria-hidden="true">{c.label[0]}</span>
            </button>
          );
        })}
      </div>
      <span className="sr-only" role="status">
        {busy ? `Loading ${current.label}` : `Character: ${current.label}`}
      </span>
    </div>
  );
}
