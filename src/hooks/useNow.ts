import { useEffect, useState } from 'react';

/** Heure courante, rafraîchie chaque seconde (ou toutes les 30 s avec `coarse`). */
export function useNow(coarse = false): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), coarse ? 30_000 : 1000);
    return () => clearInterval(id);
  }, [coarse]);
  return now;
}
