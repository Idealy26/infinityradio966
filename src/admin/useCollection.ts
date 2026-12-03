import { useCallback } from 'react';
import { useLoader } from '../hooks/useLoader';
import { errorMessage } from '../lib/api';
import { useToast } from './toast';

interface Api<T, I> {
  list: () => Promise<T[]>;
  create: (d: Partial<I>) => Promise<T>;
  update: (id: string, d: Partial<I>) => Promise<T>;
  remove: (id: string) => Promise<void>;
}

/**
 * Charge une liste depuis l'API et expose les opérations CRUD.
 * Chaque opération affiche une notification et renvoie `true` si elle a réussi.
 * `resource` doit être stable (objets de lib/api).
 */
export function useCollection<T extends { id: string }, I>(resource: Api<T, I>, labels: { created: string; updated: string; removed: string }) {
  const notify = useToast();
  const { data, error, loading, reload, setData } = useLoader(resource.list);
  const items = data ?? [];
  const setItems = useCallback((fn: (prev: T[]) => T[]) => setData((p) => fn(p ?? [])), [setData]);

  const create = useCallback(
    async (input: Partial<I>) => {
      try {
        const created = await resource.create(input);
        setItems((p) => [...p, created]);
        notify(labels.created);
        return true;
      } catch (err) {
        notify(errorMessage(err, 'Enregistrement impossible'), 'error');
        return false;
      }
    },
    [resource, notify, labels.created, setItems],
  );

  const update = useCallback(
    async (id: string, input: Partial<I>, silent = false) => {
      try {
        const updated = await resource.update(id, input);
        setItems((p) => p.map((x) => (x.id === id ? updated : x)));
        if (!silent) notify(labels.updated);
        return true;
      } catch (err) {
        notify(errorMessage(err, 'Modification impossible'), 'error');
        return false;
      }
    },
    [resource, notify, labels.updated, setItems],
  );

  const remove = useCallback(
    async (id: string, confirmText: string) => {
      if (!window.confirm(confirmText)) return false;
      try {
        await resource.remove(id);
        setItems((p) => p.filter((x) => x.id !== id));
        notify(labels.removed);
        return true;
      } catch (err) {
        notify(errorMessage(err, 'Suppression impossible'), 'error');
        return false;
      }
    },
    [resource, notify, labels.removed, setItems],
  );

  return { items, setItems, loading: loading && !data, error, reload, create, update, remove };
}
