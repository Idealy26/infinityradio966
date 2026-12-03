import { Link } from 'react-router-dom';

export default function SectionHeader({
  tag,
  title,
  desc,
  linkTo,
  linkLabel,
}: {
  tag: string;
  title: string;
  desc?: string;
  linkTo?: string;
  linkLabel?: string;
}) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginBottom: 32,
        gap: 16,
        flexWrap: 'wrap',
      }}
    >
      <div>
        <span className="eyebrow">{tag}</span>
        <h2 style={{ fontSize: 'clamp(24px, 3vw, 36px)', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 8 }}>
          {title}
        </h2>
        {desc && <p style={{ color: 'var(--text-secondary)', fontSize: 14, maxWidth: 500 }}>{desc}</p>}
      </div>
      {linkTo && (
        <Link
          to={linkTo}
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: 'var(--accent)',
            border: '1px solid rgba(255,77,109,0.3)',
            padding: '8px 16px',
            borderRadius: 'var(--radius-full)',
            whiteSpace: 'nowrap',
          }}
        >
          {linkLabel} →
        </Link>
      )}
    </div>
  );
}
