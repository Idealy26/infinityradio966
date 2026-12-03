import type { CSSProperties } from 'react';
import { useNow } from '../hooks/useNow';

/** Heure isolée dans son propre composant : seule elle se redessine chaque seconde. */
export function Clock({ style, withDate = false }: { style?: CSSProperties; withDate?: boolean }) {
  const now = useNow();
  return (
    <div>
      <time style={{ fontVariantNumeric: 'tabular-nums', ...style }}>
        {now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
      </time>
      {withDate && (
        <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.75)', textTransform: 'capitalize', marginTop: 2 }}>
          {now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
        </div>
      )}
    </div>
  );
}
