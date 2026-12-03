import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { DAYS, SHOW_CATEGORY, todayIndex } from '../../lib/format';
import type { ScheduleSlot, ScheduleSlotInput, Show } from '../../types';
import { useToast } from '../toast';
import { Btn, ColorField, Field, LoadError, Loading, Modal, PageHeader, SelectField, TextField } from '../ui';
import { useCollection } from '../useCollection';

const ROW_H = 34;

export default function SchedulePage() {
  const notify = useToast();
  const { items: slots, loading, error, reload, create, update, remove } = useCollection(api.schedule, {
    created: 'Créneau ajouté.',
    updated: 'Créneau mis à jour.',
    removed: 'Créneau supprimé.',
  });
  const [shows, setShows] = useState<Show[]>([]);
  const [showNight, setShowNight] = useState(false);
  const [editing, setEditing] = useState<ScheduleSlot | 'new' | null>(null);
  const [form, setForm] = useState<Partial<ScheduleSlotInput>>({});
  const [repeatDays, setRepeatDays] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.shows.list().then(setShows).catch(() => undefined);
  }, []);

  const now = new Date();
  const curDay = todayIndex(now);
  const curHour = now.getHours();
  const hasNight = slots.some((s) => s.startHour < 6);
  const firstHour = showNight || hasNight ? 0 : 6;
  const hours = Array.from({ length: 24 - firstHour }, (_, i) => i + firstHour);

  const openNew = (day: number, hour: number) => {
    setForm({ title: '', host: '', day, startHour: hour, endHour: Math.min(hour + 1, 24), color: '#6C63FF', showId: null });
    setRepeatDays([]);
    setEditing('new');
  };

  const openEdit = (slot: ScheduleSlot) => {
    setForm({ ...slot });
    setRepeatDays([]);
    setEditing(slot);
  };

  /** Lier une émission pré-remplit le titre, l'animateur et la couleur. */
  const pickShow = (showId: string) => {
    const show = shows.find((s) => s.id === showId);
    setForm((p) => ({
      ...p,
      showId: showId || null,
      title: show?.title ?? p.title,
      host: show?.host ?? p.host,
      color: show ? SHOW_CATEGORY[show.category].color.toUpperCase() : p.color,
    }));
  };

  const save = async () => {
    if (!form.title?.trim()) return notify('Le titre est obligatoire.', 'error');
    if ((form.endHour ?? 0) <= (form.startHour ?? 0)) return notify("L'heure de fin doit suivre l'heure de début.", 'error');
    setBusy(true);
    let ok: boolean;
    if (editing === 'new') {
      // Création sur plusieurs jours d'un coup
      const days = [...new Set([form.day!, ...repeatDays])];
      ok = true;
      for (const day of days) ok = (await create({ ...form, day })) && ok;
    } else {
      ok = editing ? await update(editing.id, form) : false;
    }
    setBusy(false);
    if (ok) setEditing(null);
  };

  if (error) return <LoadError message={error} onRetry={reload} />;
  if (loading) return <Loading />;

  return (
    <div>
      <PageHeader title="Grille horaire" subtitle={`${slots.length} créneau(x) · cliquez sur une case vide pour ajouter, sur un créneau pour le modifier`}>
        {!hasNight && (
          <Btn onClick={() => setShowNight((v) => !v)}>{showNight ? 'Masquer 0h–6h' : 'Afficher 0h–6h'}</Btn>
        )}
        <Btn variant="primary" onClick={() => openNew(curDay, Math.max(firstHour, curHour))}>
          + Nouveau créneau
        </Btn>
      </PageHeader>

      <div className="a-card week" style={{ padding: 12 }}>
        <div className="week-inner">
          <div className="week-row" style={{ borderTop: 'none' }}>
            <div />
            {DAYS.map((d, i) => (
              <div key={d} className={`week-day ${i === curDay ? 'today' : ''}`}>
                {d}
              </div>
            ))}
          </div>
          {hours.map((h) => (
            <div key={h} className="week-row">
              <div className="week-hour" style={{ color: h === curHour ? 'var(--accent)' : undefined }}>
                {h}h
              </div>
              {DAYS.map((d, day) => {
                const slot = slots.find((s) => s.day === day && s.startHour === h);
                const covered = !slot && slots.some((s) => s.day === day && h > s.startHour && h < s.endHour);
                if (covered) return <div key={d} style={{ borderLeft: '1px solid var(--border)' }} />;
                return (
                  <div key={d} style={{ position: 'relative' }}>
                    <button
                      className="week-cell"
                      style={{ width: '100%', background: day === curDay && h === curHour ? 'rgba(108,99,255,.06)' : undefined }}
                      onClick={() => openNew(day, h)}
                      aria-label={`Ajouter un créneau ${d} à ${h}h`}
                    />
                    {slot && (
                      <button
                        className="week-slot"
                        onClick={() => openEdit(slot)}
                        style={{
                          height: (slot.endHour - slot.startHour) * ROW_H - 4,
                          background: slot.color + '26',
                          border: `1px solid ${slot.color}55`,
                          color: slot.color,
                        }}
                      >
                        <div style={{ fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{slot.title}</div>
                        <div style={{ fontSize: 10, opacity: 0.75 }}>
                          {slot.startHour}h–{slot.endHour}h {slot.host && `· ${slot.host}`}
                        </div>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {editing && (
        <Modal title={editing === 'new' ? 'Nouveau créneau' : `Modifier — ${editing.title}`} onClose={() => setEditing(null)}>
          <SelectField
            label="Émission liée (optionnel)"
            value={form.showId ?? ''}
            onChange={pickShow}
            options={[{ value: '', label: '— Saisie libre —' }, ...shows.map((s) => ({ value: s.id, label: s.title }))]}
          />
          <div className="form-grid">
            <TextField label="Titre affiché" value={form.title} onChange={(v) => setForm((p) => ({ ...p, title: v }))} required />
            <TextField label="Animateur / animatrice" value={form.host} onChange={(v) => setForm((p) => ({ ...p, host: v }))} />
          </div>
          <div className="form-grid three">
            <SelectField label="Jour" value={form.day ?? 0} onChange={(v) => setForm((p) => ({ ...p, day: v }))} options={DAYS.map((d, i) => ({ value: i, label: d }))} />
            <SelectField
              label="Début"
              value={form.startHour ?? 6}
              onChange={(v) => setForm((p) => ({ ...p, startHour: v, endHour: Math.max(p.endHour ?? 0, v + 1) }))}
              options={Array.from({ length: 24 }, (_, i) => ({ value: i, label: `${i}h` }))}
            />
            <SelectField
              label="Fin"
              value={form.endHour ?? 7}
              onChange={(v) => setForm((p) => ({ ...p, endHour: v }))}
              options={Array.from({ length: 24 }, (_, i) => i + 1)
                .filter((i) => i > (form.startHour ?? 0))
                .map((i) => ({ value: i, label: i === 24 ? 'minuit' : `${i}h` }))}
            />
          </div>
          {editing === 'new' && (
            <Field label="Répéter aussi le…">
              <div className="chips" style={{ margin: 0 }}>
                {DAYS.map((d, i) =>
                  i === form.day ? null : (
                    <button
                      key={d}
                      type="button"
                      aria-pressed={repeatDays.includes(i)}
                      onClick={() => setRepeatDays((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]))}
                    >
                      {d.slice(0, 3)}
                    </button>
                  ),
                )}
              </div>
            </Field>
          )}
          <ColorField label="Couleur" value={form.color ?? '#6C63FF'} onChange={(v) => setForm((p) => ({ ...p, color: v }))} />
          <div className="form-actions split">
            {editing !== 'new' ? (
              <Btn
                variant="danger"
                onClick={async () => {
                  if (await remove(editing.id, `Supprimer le créneau « ${editing.title} » ?`)) setEditing(null);
                }}
              >
                Supprimer
              </Btn>
            ) : (
              <span />
            )}
            <div style={{ display: 'flex', gap: 10 }}>
              <Btn onClick={() => setEditing(null)}>Annuler</Btn>
              <Btn variant="primary" onClick={save} disabled={busy}>
                {busy ? 'Enregistrement…' : 'Enregistrer'}
              </Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
