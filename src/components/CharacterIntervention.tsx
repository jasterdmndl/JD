import type { CSSProperties } from 'react';
import { createPortal } from 'react-dom';

interface CharacterInterventionProps {
  visible: boolean;
  line: string;
  x: number;
  y: number;
}

export function CharacterIntervention({ visible, line, x, y }: CharacterInterventionProps) {
  const safeX =
    typeof window !== 'undefined'
      ? Math.min(window.innerWidth - 130, Math.max(130, x))
      : x;
  const safeY =
    typeof window !== 'undefined'
      ? Math.min(window.innerHeight - 110, Math.max(68, y))
      : y;

  const style = {
    '--bx': `${Math.round(safeX)}px`,
    '--by': `${Math.round(safeY)}px`,
  } as CSSProperties;

  return createPortal(
    <div
      className={`character-intervention ${visible ? 'is-visible' : ''}`}
      style={style}
      aria-live="polite"
      aria-hidden={!visible}
    >
      <div className="character-bubble">{line}</div>
    </div>,
    document.body
  );
}
