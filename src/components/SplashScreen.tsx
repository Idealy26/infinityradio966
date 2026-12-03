import logo from '../assets/Infinity.jpeg';

/** Écran affiché pendant le chargement initial des données (ou en cas d'échec). */
export default function SplashScreen({ error, onRetry }: { error: string | null; onRetry: () => void }) {
  return (
    <div className="splash">
      <div className="splash-logo">
        <img src={logo} alt="" width={120} height={120} />
        <h1>INFINITY RADIO</h1>
        <p>96.6 FM</p>
      </div>

      {error ? (
        <div style={{ marginTop: 40, textAlign: 'center' }}>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>{error}</p>
          <button className="btn-primary" onClick={onRetry}>
            Réessayer
          </button>
        </div>
      ) : (
        <div className="splash-bars" aria-label="Chargement">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
        </div>
      )}
    </div>
  );
}
