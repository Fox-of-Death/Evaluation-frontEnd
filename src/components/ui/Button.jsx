const VARIANT_CLASSES = {
  primary:
    'bg-navy-800 text-white hover:bg-navy-900 active:bg-navy-950 border border-transparent shadow-xs',
  secondary:
    'bg-white text-navy-800 hover:bg-navy-50 active:bg-navy-100 border border-border-strong',
  ghost:
    'bg-transparent text-ink-secondary hover:bg-surface-muted hover:text-ink border border-transparent',
  danger:
    'bg-danger-600 text-white hover:bg-danger-700 border border-transparent shadow-xs',
  dangerOutline:
    'bg-white text-danger-700 hover:bg-danger-50 border border-danger-200',
};

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-11 px-5 text-sm gap-2',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  disabled = false,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center rounded-lg font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
