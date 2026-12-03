import { createContext, useContext } from 'react';
import type { Player } from '../hooks/usePlayer';

export const PlayerContext = createContext<Player | null>(null);

export function usePlayerContext(): Player {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayerContext doit être utilisé dans le site public');
  return ctx;
}
