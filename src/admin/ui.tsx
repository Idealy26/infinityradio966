import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { api, errorMessage } from '../lib/api';
import { ToastContext, useToast } from './toast';
import type { Notify, ToastKind } from './toast';

// ── Notifications ───────────────────────────────────────────────────────────
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<{ id: number; text: string; kind: ToastKind }[]>([]);
  const nextId = useRef(0);

  const notify = useCallback<Notify>((text, kind = 'success') => {
    const id = ++nextId.current;
    setToasts((t) => [...t.slice(-3), { id, text, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'error' ? 5000 : 3000);
  }, []);

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div className="toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.kind}`} role={t.kind === 'error' ? 'alert' : 'status'}>
            {t.kind === 'success' ? '✓ ' : '⚠ '}
            {t.text}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// ── Éléments de base ────────────────────────────────────────────────────────
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'danger' | 'success' | 'ghost'; icon?: boolean };

export function Btn({ variant = 'ghost', icon, className = '', type = 'button', ...rest }: BtnProps) {
  return <button type={type} className={`btn ${variant === 'ghost' ? '' : variant} ${icon ? 'icon' : ''} ${className}`} {...rest} />;
}

export function Badge({ color, children }: { color: string; children: ReactNode }) {
  return (
    <span className="badge" style={{ color, background: color + '22' }}>
      {children}
    </span>
  );
}

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: ReactNode; children?: ReactNode }) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{children}</div>}
    </div>
  );
}

export function Empty({ icon, text }: { icon: string; text: string }) {
  return (
    <div className="empty-state">
      <div className="icon" aria-hidden="true">{icon}</div>
      <p>{text}</p>
    </div>
  );
}

export function Loading({ label = 'Chargement…' }: { label?: string }) {
  return (
    <div className="center-screen">
      <div className="spinner-a" />
      <span>{label}</span>
    </div>
  );
}

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="center-screen">
      <div style={{ fontSize: 36 }}>⚠️</div>
      <p style={{ color: 'var(--text)' }}>{message}</p>
      <Btn variant="primary" onClick={onRetry}>
        Réessayer
      </Btn>
    </div>
  );
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const titleId = useId();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="modal-head">
          <h2 id={titleId}>{title}</h2>
          <button onClick={onClose} aria-label="Fermer">
            ×
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

// ── Champs de formulaire ────────────────────────────────────────────────────
export function Field({ label, hint, children, htmlFor }: { label: string; hint?: ReactNode; children: ReactNode; htmlFor?: string }) {
  return (
    <div className="field">
      {htmlFor ? <label htmlFor={htmlFor}>{label}</label> : <span className="label">{label}</span>}
      {children}
      {hint && <div className="hint">{hint}</div>}
    </div>
  );
}

/** Champ texte lié à une clé d'un objet de formulaire. */
export function TextField({
  label,
  value,
  onChange,
  hint,
  multiline,
  rows,
  ...rest
}: {
  label: string;
  value: string | number | null | undefined;
  onChange: (v: string) => void;
  hint?: ReactNode;
  multiline?: boolean;
  rows?: number;
  type?: string;
  placeholder?: string;
  required?: boolean;
  maxLength?: number;
  min?: number;
  max?: number;
  autoComplete?: string;
}) {
  const id = useId();
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      {multiline ? (
        <textarea id={id} className="a-input" rows={rows ?? 4} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} />
      ) : (
        <input id={id} className="a-input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} />
      )}
    </Field>
  );
}

export function SelectField<T extends string | number>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  const id = useId();
  return (
    <Field label={label} htmlFor={id}>
      <select
        id={id}
        className="a-input"
        value={String(value)}
        onChange={(e) => {
          const raw = e.target.value;
          onChange((typeof value === 'number' ? Number(raw) : raw) as T);
        }}
      >
        {options.map((o) => (
          <option key={String(o.value)} value={String(o.value)}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} className="toggle" onClick={() => onChange(!on)} />;
}

export function ToggleRow({ title, desc, on, onChange }: { title: string; desc?: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="toggle-row">
      <div>
        <strong>{title}</strong>
        {desc && <span className="muted small">{desc}</span>}
      </div>
      <Toggle on={on} onChange={onChange} label={title} />
    </div>
  );
}

const PALETTE = ['#6C63FF', '#FF4D8D', '#FF4D6D', '#45B7D1', '#00B894', '#F7B731', '#A29BFE', '#FD79A8'];

export function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <Field label={label}>
      <div className="swatches">
        {PALETTE.map((c) => (
          <button
            key={c}
            type="button"
            className="swatch"
            aria-label={c}
            aria-pressed={value?.toUpperCase() === c}
            style={{ background: c }}
            onClick={() => onChange(c)}
          />
        ))}
        <input
          type="color"
          aria-label="Couleur personnalisée"
          value={value || '#6C63FF'}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          style={{ width: 34, height: 30, border: 'none', background: 'none', cursor: 'pointer' }}
        />
      </div>
    </Field>
  );
}

/** URL d'image + bouton d'envoi d'un fichier (stocké sur le serveur). */
export function ImageField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const id = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const notify = useToast();

  const upload = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return notify('Image trop lourde (5 Mo maximum)', 'error');
    setBusy(true);
    try {
      const { url } = await api.upload(file);
      onChange(url);
      notify('Image envoyée.');
    } catch (err) {
      notify(errorMessage(err, "Envoi de l'image impossible"), 'error');
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <Field label={label} htmlFor={id} hint="JPEG, PNG, WebP ou GIF · 5 Mo max · ou collez une URL https://">
      <div className="image-field">
        {value ? <img className="preview" src={value} alt="" /> : <div className="preview" />}
        <input id={id} className="a-input" value={value} onChange={(e) => onChange(e.target.value)} placeholder="https://… ou envoyez un fichier" />
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          hidden
          onChange={(e) => upload(e.target.files?.[0])}
        />
        <Btn onClick={() => fileRef.current?.click()} disabled={busy}>
          {busy ? 'Envoi…' : '⬆ Fichier'}
        </Btn>
      </div>
    </Field>
  );
}
