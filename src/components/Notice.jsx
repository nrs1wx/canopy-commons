export function ErrorNotice({ children, onRetry }) {
  return <div className="notice notice-error" role="alert"><p>{children}</p>{onRetry && <button className="text-button" onClick={onRetry}>Try again</button>}</div>;
}

export function EmptyState({ eyebrow = 'Nothing here yet', title, children, action }) {
  return <section className="empty-state"><span className="eyebrow">{eyebrow}</span><h2>{title}</h2><p>{children}</p>{action}</section>;
}
