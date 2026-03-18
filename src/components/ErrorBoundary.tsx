import type { ReactNode } from 'react';
import { Component } from 'react';

type Props = {
  children: ReactNode;
};

type State = {
  hasError: boolean;
  error?: Error;
};

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: unknown) {
    // Production-friendly: log the error. You can wire this to Sentry/LogRocket later.
    console.error('Unhandled UI error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center p-6">
          <div className="max-w-xl w-full rounded-[2.5rem] ios-glass p-10 text-center shadow-xl">
            <h1 className="text-2xl font-black text-gray-900 mb-3">Something went wrong</h1>
            <p className="text-gray-600 mb-8">
              Please refresh the page. If the issue continues, contact support.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-8 py-4 rounded-2xl bg-blue-900 text-white font-bold shadow-lg hover:shadow-xl transition-all active:scale-95"
            >
              Refresh
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

