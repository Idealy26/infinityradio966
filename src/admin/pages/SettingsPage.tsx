import { useState } from 'react';
import { useLoader } from '../../hooks/useLoader';
import type { ReactNode } from 'react';
import { api, errorMessage } from '../../lib/api';
import type { Settings } from '../../types';
import { useToast } from '../toast';
import { Btn, LoadError, Loading, PageHeader, TextField, ToggleRow } from '../ui';

function Section({ title, icon, children }: { title: string; icon: string; children: ReactNode }) {
  return (
    <section className="a-card" style={{ padding: 0 }}>
      <h2 style={{ padding: '16px 22px', borderBottom: '1px solid var(--border)', margin: 0, display: 'flex', gap: 10 }}>
        <span aria-hidden="true">{icon}</span>
        {title}
      </h2>
      <div style={{ padding: 22 }}>{children}</div>
    </section>
  );
}

export default function SettingsPage() {
  const { data, error, reload } = useLoader(api.settings.get);
  if (error) return <LoadError message={error} onRetry={reload} />;
  if (!data) return <Loading />;
  return <SettingsForm initial={data} />;
}

function SettingsForm({ initial }: { initial: Settings }) {
  const notify = useToast();
  const [saved, setSaved] = useState(initial);
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);

  const set = <K extends keyof Settings>(k: K) => (v: Settings[K]) => setForm((p) => ({ ...p, [k]: v }));
  const dirty = JSON.stringify(form) !== JSON.stringify(saved);

  const save = async () => {
    // N'envoie que les champs modifiés
    const patch = Object.fromEntries(
      Object.entries(form).filter(([k, v]) => saved[k as keyof Settings] !== v),
    ) as Partial<Settings>;
    setBusy(true);
    try {
      const s = await api.settings.update(patch);
      setSaved(s);
      setForm(s);
      notify('Paramètres enregistrés.');
    } catch (err) {
      notify(errorMessage(err, 'Enregistrement impossible'), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ paddingBottom: 60 }}>
      <PageHeader title="Paramètres" subtitle="Informations affichées sur le site public. Le flux audio se règle dans « Antenne »." />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <Section title="Identité" icon="📻">
          <div className="form-grid">
            <TextField label="Nom de la radio" value={form.radioName} onChange={set('radioName')} required maxLength={80} />
            <TextField label="Année de création" value={form.foundedYear} onChange={set('foundedYear')} maxLength={4} placeholder="2015" />
          </div>
          <TextField label="Slogan" value={form.tagline} onChange={set('tagline')} maxLength={160} />
          <TextField label="Présentation (page À propos)" value={form.aboutText} onChange={set('aboutText')} multiline rows={4} />
        </Section>

        <Section title="Contact" icon="📇">
          <div className="form-grid">
            <TextField label="Email" type="email" value={form.email} onChange={set('email')} />
            <TextField label="Téléphone" value={form.phone} onChange={set('phone')} />
          </div>
          <TextField label="Adresse" value={form.address} onChange={set('address')} />
        </Section>

        <Section title="Réseaux sociaux" icon="🔗">
          <div className="form-grid three">
            <TextField label="Facebook" value={form.facebookUrl} onChange={set('facebookUrl')} placeholder="https://facebook.com/…" />
            <TextField label="Instagram" value={form.instagramUrl} onChange={set('instagramUrl')} placeholder="https://instagram.com/…" />
            <TextField label="YouTube" value={form.youtubeUrl} onChange={set('youtubeUrl')} placeholder="https://youtube.com/…" />
          </div>
          <p className="muted small">Les liens renseignés apparaissent dans le pied de page du site.</p>
        </Section>

        <Section title="Fonctionnalités" icon="🛠️">
          <ToggleRow
            title="Formulaire de contact"
            desc="Les messages arrivent dans « Messages »."
            on={form.enableContactForm}
            onChange={set('enableContactForm')}
          />
          <ToggleRow
            title="Inscription à la newsletter"
            desc="Affiche le formulaire d'inscription sur l'accueil."
            on={form.enableNewsletter}
            onChange={set('enableNewsletter')}
          />
          <ToggleRow
            title="Statistiques d'audience"
            desc="Relève le nombre d'auditeurs toutes les 15 minutes pour le graphique du tableau de bord."
            on={form.enableStats}
            onChange={set('enableStats')}
          />
        </Section>
      </div>

      <div
        style={{
          position: 'sticky',
          bottom: 16,
          marginTop: 20,
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 10,
          padding: 12,
          borderRadius: 12,
          background: dirty ? 'rgba(24,24,42,.95)' : 'transparent',
          border: dirty ? '1px solid var(--border2)' : '1px solid transparent',
        }}
      >
        {dirty && <span className="muted small" style={{ marginRight: 'auto', alignSelf: 'center' }}>Modifications non enregistrées</span>}
        <Btn onClick={() => setForm(saved)} disabled={!dirty || busy}>
          Annuler
        </Btn>
        <Btn variant="primary" onClick={save} disabled={!dirty || busy}>
          {busy ? 'Enregistrement…' : 'Enregistrer'}
        </Btn>
      </div>
    </div>
  );
}
