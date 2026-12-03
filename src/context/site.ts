import { createContext, useContext } from 'react';
import type { PublicSiteData } from '../types';

export const SiteContext = createContext<PublicSiteData | null>(null);

/** Données du site public (chargées une fois par le PublicLayout). */
export function useSite(): PublicSiteData {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite doit être utilisé dans le site public');
  return ctx;
}

/** Station principale = première station (ordre défini dans l'admin). */
export function useMainStation() {
  return useSite().stations[0] ?? null;
}
