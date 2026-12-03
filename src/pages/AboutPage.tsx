import { useState } from 'react';
import type { FormEvent } from 'react';
import { useMainStation, useSite } from '../context/site';
import { usePageTitle } from '../hooks/usePageTitle';
import { errorMessage, publicApi } from '../lib/api';
import { formatCompact } from '../lib/format';

const VALUES = [
  { icon: '📡', title: 'Accessibilité', desc: "L'information et la culture doivent être accessibles à tous, partout et à tout moment." },
  { icon: '🌍', title: 'Diversité', desc: 'Notre programmation reflète la richesse des cultures malgaches, africaines et du monde entier.' },
  { icon: '⚡', title: 'Réactivité', desc: "L'actualité n'attend pas. Nous couvrons les événements en temps réel, avec rigueur et impartialité." },
  { icon: '🎵', title: 'Passion', desc: 'La musique est au cœur de tout. Chaque titre est choisi avec soin pour une expérience unique.' },
];

export default function AboutPage() {
  const { settings, team, stations, shows } = useSite();
  const station = useMainStation();
  usePageTitle('À propos', settings.radioName);

  const stats = [
    settings.foundedYear && { v: settings.foundedYear, l: 'Année de création' },
    station && station.listeners > 0 && { v: formatCompact(station.listeners), l: 'Auditeurs à l’écoute' },
    shows.length > 0 && { v: String(shows.length), l: shows.length > 1 ? 'Émissions' : 'Émission' },
    { v: '24/7', l: 'En direct' },
    stations.length > 1 && { v: String(stations.length), l: 'Stations' },
  ].filter(Boolean) as { v: string; l: string }[];

  return (
    <div className="page" style={{ overflowX: 'hidden' }}>
      <div className="container">
        <section className="fade-up" style={{ textAlign: 'center', maxWidth: 720, margin: '0 auto 80px' }}>
          <div style={{ fontSize: 64, marginBottom: 20 }} aria-hidden="true">📻</div>
          <h1 style={{ fontSize: 'clamp(32px, 5vw, 64px)', fontWeight: 800, letterSpacing: '-0.04em', marginBottom: 20, lineHeight: 1.1 }}>
            La radio qui vous <span className="gradient-text">ressemble</span>
          </h1>
          {settings.aboutText && (
            <p style={{ fontSize: 17, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 32, whiteSpace: 'pre-line' }}>
              {settings.aboutText}
            </p>
          )}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            {stats.map(({ v, l }) => (
              <div key={l} className="card" style={{ borderRadius: 'var(--radius-md)', padding: '18px 28px', minWidth: 120 }}>
                <div className="gradient-text" style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 800 }}>
                  {v}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{l}</div>
              </div>
            ))}
          </div>
        </section>

        <section style={{ marginBottom: 80 }}>
          <h2 style={{ fontSize: 32, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 32, textAlign: 'center' }}>Nos valeurs</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
            {VALUES.map(({ icon, title, desc }) => (
              <div key={title} className="card lift" style={{ padding: '28px 24px' }}>
                <div
                  aria-hidden="true"
                  style={{
                    fontSize: 32,
                    marginBottom: 16,
                    width: 60,
                    height: 60,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'var(--bg-secondary)',
                    borderRadius: 16,
                  }}
                >
                  {icon}
                </div>
                <h3 style={{ fontSize: 18, marginBottom: 10 }}>{title}</h3>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {team.length > 0 && (
          <section style={{ marginBottom: 80 }}>
            <h2 style={{ fontSize: 32, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 10, textAlign: 'center' }}>Notre équipe</h2>
            <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: 36, fontSize: 14 }}>
              Des professionnels passionnés derrière chaque émission.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20 }}>
              {team.map((m) => (
                <div key={m.id} className="card lift" style={{ padding: '28px 20px', textAlign: 'center' }}>
                  <div
                    aria-hidden="true"
                    style={{
                      width: 72,
                      height: 72,
                      borderRadius: '50%',
                      background: m.color + '22',
                      border: `2px solid ${m.color}44`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 32,
                      margin: '0 auto 16px',
                    }}
                  >
                    {m.emoji}
                  </div>
                  <h3 style={{ fontSize: 16, marginBottom: 6 }}>{m.name}</h3>
                  <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{m.role}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section
          id="contact"
          className="two-cols card"
          style={{ background: 'linear-gradient(135deg, var(--bg-secondary), var(--bg-card))', padding: 'clamp(24px, 5vw, 48px)' }}
        >
          <div>
            <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 12, letterSpacing: '-0.03em' }}>Contactez-nous</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 24, lineHeight: 1.6, fontSize: 14 }}>
              Pour toute proposition d'émission, partenariat ou information, notre équipe est disponible.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 14, color: 'var(--text-secondary)' }}>
              {settings.email && (
                <a href={`mailto:${settings.email}`} style={{ display: 'flex', gap: 10 }}>
                  <span aria-hidden="true">📧</span> {settings.email}
                </a>
              )}
              {settings.phone && (
                <a href={`tel:${settings.phone.replace(/\s/g, '')}`} style={{ display: 'flex', gap: 10 }}>
                  <span aria-hidden="true">📞</span> {settings.phone}
                </a>
              )}
              {settings.address && (
                <span style={{ display: 'flex', gap: 10 }}>
                  <span aria-hidden="true">📍</span> {settings.address}
                </span>
              )}
            </div>
          </div>

          {settings.enableContactForm ? (
            <ContactForm />
          ) : (
            <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Écrivez-nous directement par email ou par téléphone.</p>
          )}
        </section>
      </div>
    </div>
  );
}

function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', message: '', website: '' });
  const [state, setState] = useState<{ kind: 'idle' | 'busy' | 'ok' | 'err'; msg?: string }>({ kind: 'idle' });
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setState({ kind: 'busy' });
    try {
      await publicApi.contact(form);
      setForm({ name: '', email: '', message: '', website: '' });
      setState({ kind: 'ok', msg: 'Message envoyé, merci ! Nous vous répondrons rapidement.' });
    } catch (err) {
      setState({ kind: 'err', msg: errorMessage(err, "Envoi impossible pour le moment") });
    }
  };

  return (
    <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <label className="sr-only" htmlFor="c-name">Votre nom</label>
      <input id="c-name" className="input" placeholder="Votre nom" required maxLength={120} value={form.name} onChange={set('name')} />
      <label className="sr-only" htmlFor="c-email">Votre email</label>
      <input id="c-email" className="input" type="email" placeholder="Votre email" required value={form.email} onChange={set('email')} />
      <label className="sr-only" htmlFor="c-msg">Votre message</label>
      <textarea
        id="c-msg"
        className="input"
        placeholder="Votre message…"
        rows={4}
        required
        minLength={10}
        maxLength={5000}
        value={form.message}
        onChange={set('message')}
        style={{ resize: 'vertical' }}
      />
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={form.website}
        onChange={set('website')}
        style={{ position: 'absolute', left: -9999, width: 1, height: 1 }}
      />
      <button type="submit" className="btn-primary" disabled={state.kind === 'busy'} style={{ borderRadius: 'var(--radius-md)' }}>
        {state.kind === 'busy' ? 'Envoi…' : 'Envoyer le message'}
      </button>
      {state.msg && (
        <p className={`form-feedback ${state.kind === 'ok' ? 'ok' : 'err'}`} role="status">
          {state.msg}
        </p>
      )}
    </form>
  );
}
