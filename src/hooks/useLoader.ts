import { useCallback, useEffect, useState } from 'react';
import { errorMessage } from '../lib/api';

interface Result<T> {
  version: number;
  data?: T;
  error?: string;
}

/**
 * Charge une donnée asynchrone et permet de la recharger.
 * `fetcher` doit être stable (défini hors du composant ou via useCallback).
 */
export function useLoader<T>(fetcher: () => Promise<T>) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<Result<T>>({ version: -1 });

  useEffect(() => {
    let cancelled = false;
    fetcher()
      .then((data) => !cancelled && setResult({ version, data }))
      .catch((err) => !cancelled && setResult({ version, error: errorMessage(err, 'Chargement impossible') }));
    return () => {
      cancelled = true;
    };
  }, [fetcher, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const setData = useCallback(
    (updater: (prev: T | undefined) => T) => setResult((r) => ({ ...r, data: updater(r.data) })),
    [],
  );
  const loading = result.version !== version;

  return {
    data: result.data,
    // Pendant un rechargement après erreur, on réaffiche le chargement
    error: loading ? undefined : result.error,
    loading,
    reload,
    setData,
  };
}
