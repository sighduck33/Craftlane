import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg px-6 py-14 sm:py-16 text-center">
      <h3 className="text-lg font-semibold text-[var(--color-ink)] mb-2">{title}</h3>
      <p className="text-sm text-[var(--color-ink-muted)] max-w-md mx-auto leading-relaxed">
        {description}
      </p>
      {action ? <div className="mt-6 flex items-center justify-center gap-3">{action}</div> : null}
    </div>
  );
}
