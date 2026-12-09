export function Notice({ type = 'error', children, onClose }) {
  if (!children) return null;
  return (
    <div className={`notice notice-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <span>{children}</span>
      {onClose && <button type="button" aria-label="Dismiss message" onClick={onClose}>×</button>}
    </div>
  );
}

export function Loading({ label = 'Loading…' }) {
  return <div className="loading-state"><span className="spinner" />{label}</div>;
}

export function EmptyState({ title, children }) {
  return <div className="empty-state"><span className="empty-symbol">⌕</span><h3>{title}</h3><p>{children}</p></div>;
}
