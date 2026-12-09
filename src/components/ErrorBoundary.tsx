import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export default class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  declare readonly props: ErrorBoundaryProps;
  public state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FBFBFC] text-[#061426] flex items-center justify-center p-6 font-sans">
          <div className="max-w-md w-full border border-[#DDD3C0] bg-white p-7 text-left shadow-sm">
            <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#A34E2D] font-bold mb-2">
              PHARMASIGNAL
            </div>
            <h1 className="font-serif text-xl font-bold mb-2">
              Unable to complete request
            </h1>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-[#061426] text-white text-xs font-mono font-bold uppercase tracking-wider hover:bg-[#142370] cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
