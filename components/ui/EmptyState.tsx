import Link from 'next/link';

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: { label: string; href?: string; onClick?: () => void };
}

export function EmptyState({ title, description, icon, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
      {icon && <div className="mb-5 text-ink-muted">{icon}</div>}
      <h3 className="font-display text-2xl font-semibold">{title}</h3>
      {description && <p className="mt-2 max-w-sm text-sm text-ink-muted">{description}</p>}
      {action &&
        (action.href ? (
          <Link href={action.href} className="btn-outline mt-6">
            {action.label}
          </Link>
        ) : (
          <button onClick={action.onClick} className="btn-outline mt-6">
            {action.label}
          </button>
        ))}
    </div>
  );
}
