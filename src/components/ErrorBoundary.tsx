import { Component, type ErrorInfo, type ReactNode } from 'react';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled UI error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[var(--color-canvas)] px-5">
          <div className="max-w-md w-full border border-[var(--color-border)] bg-[var(--color-surface)] rounded-lg p-8 text-center">
            <h1 className="text-xl font-bold text-[var(--color-ink)]">Something went wrong</h1>
            <p className="mt-2 text-sm text-[var(--color-ink-muted)] leading-relaxed">
              An unexpected error occurred while rendering this page. Please refresh to try again.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 px-5 py-2.5 text-sm font-medium rounded-md bg-[var(--color-accent)] text-white cursor-pointer"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
