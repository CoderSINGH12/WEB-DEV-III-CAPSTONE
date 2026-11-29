import { AlertCircle, Inbox } from 'lucide-react';

export const Avatar = ({ src, name = 'User', size = 40, online = false }) => {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  return (
    <div style={{ position: 'relative', display: 'inline-flex', flexShrink: 0 }}>
      <div
        className="avatar"
        style={{
          width: size,
          height: size,
          fontSize: Math.max(12, Math.round(size * 0.36)),
        }}
      >
        {src ? <img src={src} alt={name} /> : initials || 'U'}
      </div>
      {online && (
        <span
          title="Online"
          style={{
            position: 'absolute',
            bottom: 0,
            right: 0,
            width: Math.max(9, Math.round(size * 0.24)),
            height: Math.max(9, Math.round(size * 0.24)),
            borderRadius: '999px',
            background: 'var(--success)',
            border: '2px solid var(--bg-surface)',
          }}
        />
      )}
    </div>
  );
};

export const Badge = ({ children, variant = 'neutral' }) => (
  <span className={`badge badge-${variant}`}>{children}</span>
);

export const LoadingState = ({ label = 'Loading data...' }) => (
  <div
    style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
      padding: '56px 20px',
      color: 'var(--text-secondary)',
    }}
  >
    <div className="spinner" />
    <span style={{ fontSize: '0.9rem' }}>{label}</span>
  </div>
);

export const EmptyState = ({ icon: Icon = Inbox, title, description, action }) => (
  <div
    className="card"
    style={{
      textAlign: 'center',
      padding: '48px 24px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 10,
    }}
  >
    <div
      style={{
        width: 48,
        height: 48,
        borderRadius: 12,
        background: 'var(--bg-elevated)',
        border: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--text-secondary)',
      }}
    >
      <Icon size={22} />
    </div>
    <h3 style={{ fontSize: '1.05rem', fontWeight: 600 }}>{title}</h3>
    {description && (
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', maxWidth: 420 }}>
        {description}
      </p>
    )}
    {action && <div style={{ marginTop: 8 }}>{action}</div>}
  </div>
);

export const ErrorBanner = ({ message, onRetry }) => {
  if (!message) return null;
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        padding: '12px 16px',
        borderRadius: 'var(--radius-sm)',
        background: 'var(--danger-soft)',
        border: '1px solid rgba(239,68,68,0.35)',
        color: '#fca5a5',
        marginBottom: 18,
        fontSize: '0.88rem',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <AlertCircle size={17} />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button className="btn btn-sm btn-secondary" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  );
};

export const SuccessBanner = ({ message }) => {
  if (!message) return null;
  return (
    <div
      style={{
        padding: '12px 16px',
        borderRadius: 'var(--radius-sm)',
        background: 'var(--success-soft)',
        border: '1px solid rgba(16,185,129,0.35)',
        color: '#6ee7b7',
        marginBottom: 18,
        fontSize: '0.88rem',
      }}
    >
      {message}
    </div>
  );
};

export const StatCard = ({ label, value, hint, icon: Icon, accent = 'violet' }) => (
  <div className="card">
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
          {label}
        </div>
        <div style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: 6, letterSpacing: '-0.02em' }}>
          {value}
        </div>
        {hint && (
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>{hint}</div>
        )}
      </div>
      {Icon && (
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: 10,
            background: `var(--accent-${accent}-soft, var(--accent-violet-soft))`,
            color: accent === 'blue' ? '#93c5fd' : accent === 'success' ? '#6ee7b7' : '#c4b5fd',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon size={18} />
        </div>
      )}
    </div>
  </div>
);

export const PageHeader = ({ title, subtitle, actions }) => (
  <div className="page-header">
    <div>
      <h1 className="page-title">{title}</h1>
      {subtitle && <p className="page-subtitle">{subtitle}</p>}
    </div>
    {actions && <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>{actions}</div>}
  </div>
);

export const Modal = ({ open, onClose, title, children }) => {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 18,
          }}
        >
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>{title}</h2>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};
