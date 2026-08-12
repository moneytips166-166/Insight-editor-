import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("App crashed:", error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-bg px-8 text-center">
          <p className="text-3xl">😵</p>
          <h1 className="text-lg font-bold text-primary">Something went wrong</h1>
          <p className="max-w-xs text-sm text-secondary-ink">{this.state.error.message}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-2 rounded-lg bg-accent px-5 py-2 text-sm font-semibold text-white"
          >
            Reload app
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
