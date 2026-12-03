import { Link } from 'react-router-dom';
import { useSite } from '../context/site';
import { usePageTitle } from '../hooks/usePageTitle';

export default function NotFoundPage() {
  const { settings } = useSite();
  usePageTitle('Page introuvable', settings.radioName);

  return (
    <div className="page container empty" style={{ minHeight: '60vh' }}>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 96, fontWeight: 800 }} className="gradient-text">
        404
      </div>
      <p style={{ marginBottom: 28, fontSize: 16 }}>Cette page n'existe pas ou a été déplacée.</p>
      <Link to="/" className="btn-primary">
        Retour à l'accueil
      </Link>
    </div>
  );
}
