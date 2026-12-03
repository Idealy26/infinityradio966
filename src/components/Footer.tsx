import { Link } from 'react-router-dom';
import { useMainStation, useSite } from '../context/site';

export default function Footer() {
  const { settings } = useSite();
  const station = useMainStation();
  const socials = [
    { label: 'Facebook', url: settings.facebookUrl },
    { label: 'Instagram', url: settings.instagramUrl },
    { label: 'YouTube', url: settings.youtubeUrl },
  ].filter((s) => s.url);

  return (
    <footer
      style={{
        position: 'relative',
        zIndex: 1,
        borderTop: '1px solid var(--border)',
        background: 'var(--bg-secondary)',
        padding: '48px 0 32px',
        marginTop: 40,
      }}
    >
      <div
        className="container"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 32 }}
      >
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, marginBottom: 8 }}>
            {settings.radioName}
            {station?.frequency && <span style={{ color: 'var(--accent)' }}> · {station.frequency}</span>}
          </div>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', maxWidth: 280 }}>{settings.tagline}</p>
        </div>

        <nav aria-label="Liens du pied de page" style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14 }}>
          <strong style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>
            Navigation
          </strong>
          <Link to="/live">Écouter en direct</Link>
          <Link to="/emissions">Émissions & grille</Link>
          <Link to="/actualites">Actualités</Link>
          <Link to="/a-propos">À propos & contact</Link>
        </nav>

        {(settings.email || settings.phone || settings.address) && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14, color: 'var(--text-secondary)' }}>
            <strong style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>
              Contact
            </strong>
            {settings.email && <a href={`mailto:${settings.email}`}>{settings.email}</a>}
            {settings.phone && <a href={`tel:${settings.phone.replace(/\s/g, '')}`}>{settings.phone}</a>}
            {settings.address && <span>{settings.address}</span>}
          </div>
        )}

        {socials.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14 }}>
            <strong style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>
              Suivez-nous
            </strong>
            {socials.map((s) => (
              <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer">
                {s.label}
              </a>
            ))}
          </div>
        )}
      </div>

      <div className="container" style={{ marginTop: 32, fontSize: 12, color: 'var(--text-muted)' }}>
        © {new Date().getFullYear()} {settings.radioName}. Tous droits réservés.
      </div>
    </footer>
  );
}
