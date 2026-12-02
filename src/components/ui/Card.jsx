export function Card({ children, className = '' }) {
  return (
    <div
      className={`rounded-xl border border-border bg-surface-card shadow-[var(--shadow-card)] ${className}`}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, description, action, className = '' }) {
  return (
    <div
      className={`flex flex-col gap-2 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      <div>
        {title && <h2 className="text-base font-semibold text-ink">{title}</h2>}
        {description && <p className="mt-0.5 text-sm text-ink-secondary">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function CardBody({ children, className = '' }) {
  return <div className={`p-5 ${className}`}>{children}</div>;
}
