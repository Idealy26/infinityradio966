const team = [
  {
    name: 'Zoha le grand Manitou',
    role: 'Directeur générale & animateur',
    emoji: '🎙️',
    color: '#FF4D6D',
  },
  {
    name: 'Jean-Paul Rakoto',
    role: 'Responsable actualités',
    emoji: '📰',
    color: '#45B7D1',
  },
  {
    name: 'Jean Pierre',
    role: 'Directeur des sports',
    emoji: '⚽',
    color: '#00B894',
  },
  {
    name: 'Carine Mboup',
    role: 'Productrice & animatrice',
    emoji: '🎧',
    color: '#A29BFE',
  },
  {
    name: 'Zeldris 77',
    role: 'Responsable informatique',
    emoji: '🎧',
    color: '#A29BFE',
  },
];

const values = [
  {
    icon: '📡',
    title: 'Accessibilité',
    desc: "Nous croyons que l'information et la culture doivent être accessibles à tous, partout et à tout moment.",
  },
  {
    icon: '🌍',
    title: 'Diversité',
    desc: 'Notre programmation reflète la richesse des cultures africaines et mondiales, avec une ouverture sans frontières.',
  },
  {
    icon: '⚡',
    title: 'Réactivité',
    desc: "L'actualité ne attend pas. Nous couvrons les événements en temps réel avec rigueur et impartialité.",
  },
  {
    icon: '🎵',
    title: 'Passion',
    desc: "La musique est au cœur de tout. Nous sélectionnons avec soin chaque titre pour offrir une expérience unique.",
  },
];

export default function AboutPage() {
  return (
    <div style={{ padding: '60px 0 100px', overflowX: 'hidden' }}>
      <div className="container">

        {/* Hero */}
        <div
          className="fade-up"
          style={{
            textAlign: 'center',
            maxWidth: 720,
            margin: '0 auto 80px',
          }}
        >
          <div style={{ fontSize: 64, marginBottom: 20 }}>📻</div>
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(32px, 5vw, 64px)',
              fontWeight: 800,
              letterSpacing: '-0.04em',
              marginBottom: 20,
              lineHeight: 1.1,
            }}
          >
            La radio qui vous
            <span
              style={{
                background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              {' '}ressemble
            </span>
          </h1>
          <p
            style={{
              fontSize: 17,
              color: 'var(--text-secondary)',
              lineHeight: 1.7,
              marginBottom: 32,
            }}
          >
            Infinity Radio est née d'une conviction simple : la radio a encore de l'avenir. 
            À travers nos émissions, notre musique et nos actualités, nous tissons chaque jour 
            un lien unique avec nos auditeurs.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            {[
              { v: '2015', l: 'Année de création' },
              { v: '72k+', l: 'Auditeurs fidèles' },
              { v: '1', l: 'Stations' },
              { v: '24/7', l: 'En direct' },
            ].map(({ v, l }) => (
              <div
                key={l}
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '18px 28px',
                  textAlign: 'center',
                  minWidth: 120,
                }}
              >
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 32,
                    fontWeight: 800,
                    background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  {v}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Values */}
        <div style={{ marginBottom: 80 }}>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 32,
              fontWeight: 800,
              letterSpacing: '-0.03em',
              marginBottom: 32,
              textAlign: 'center',
            }}
          >
            Nos valeurs
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: 20,
            }}
          >
            {values.map(({ icon, title, desc }) => (
              <div
                key={title}
                style={{
                  background: 'var(--bg-card)',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border)',
                  padding: '28px 24px',
                  transition: 'transform 0.2s, border-color 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.borderColor = 'var(--border-hover)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = '';
                  e.currentTarget.style.borderColor = 'var(--border)';
                }}
              >
                <div
                  style={{
                    fontSize: 36,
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
                <h3
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 18,
                    fontWeight: 700,
                    marginBottom: 10,
                  }}
                >
                  {title}
                </h3>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Team */}
        <div style={{ marginBottom: 80 }}>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 32,
              fontWeight: 800,
              letterSpacing: '-0.03em',
              marginBottom: 10,
              textAlign: 'center',
            }}
          >
            Notre équipe
          </h2>
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: 36, fontSize: 14 }}>
            Des professionnels passionnés derrière chaque émission.
          </p>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: 20,
            }}
          >
            {team.map(({ name, role, emoji, color }) => (
              <div
                key={name}
                style={{
                  background: 'var(--bg-card)',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border)',
                  padding: '28px 20px',
                  textAlign: 'center',
                  transition: 'transform 0.2s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-4px)')}
                onMouseLeave={(e) => (e.currentTarget.style.transform = '')}
              >
                <div
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: '50%',
                    background: color + '22',
                    border: `2px solid ${color}44`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 32,
                    margin: '0 auto 16px',
                  }}
                >
                  {emoji}
                </div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, marginBottom: 6 }}>
                  {name}
                </h3>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{role}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Contact */}
        <div
          style={{
            background: 'linear-gradient(135deg, var(--bg-secondary), var(--bg-card))',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border)',
            padding: '48px 40px',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 40,
            alignItems: 'center',
          }}
          className="contact-grid"
        >
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 800, marginBottom: 12, letterSpacing: '-0.03em' }}>
              Contactez-nous
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 24, lineHeight: 1.6, fontSize: 14 }}>
              Pour toute proposition d'émission, partenariat ou information, notre équipe est disponible.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { icon: '📧', label: 'contact@infinityradio.fm' },
                { icon: '📞', label: '+261 34 20 514 92' },
                { icon: '📍', label: 'Tolagnaro, Madagascar' },
              ].map(({ icon, label }) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, color: 'var(--text-secondary)' }}>
                  <span style={{ fontSize: 18 }}>{icon}</span>
                  {label}
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <input
              type="text"
              placeholder="Votre nom"
              style={inputStyle}
            />
            <input
              type="email"
              placeholder="Votre email"
              style={inputStyle}
            />
            <textarea
              placeholder="Votre message…"
              rows={4}
              style={{ ...inputStyle, resize: 'vertical' }}
            />
            <button
              style={{
                padding: '13px',
                borderRadius: 'var(--radius-md)',
                background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
                color: '#fff',
                fontWeight: 600,
                fontSize: 14,
                border: 'none',
                cursor: 'pointer',
                transition: 'opacity 0.2s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.9')}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
            >
              Envoyer le message
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 700px) {
          .contact-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  padding: '11px 16px',
  borderRadius: 'var(--radius-md)',
  background: 'var(--bg-primary)',
  border: '1px solid var(--border)',
  color: 'var(--text-primary)',
  fontSize: 14,
  outline: 'none',
  fontFamily: 'var(--font-body)',
  width: '100%',
};