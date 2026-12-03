import { useEffect } from 'react';

/** Met à jour le titre de l'onglet : « Page · Nom de la radio ». */
export function usePageTitle(title: string | null, radioName = 'Infinity Radio') {
  useEffect(() => {
    document.title = title ? `${title} · ${radioName}` : `${radioName} — 96.6 FM`;
  }, [title, radioName]);
}
