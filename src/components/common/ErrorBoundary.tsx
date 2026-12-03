import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('FlowCraft ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E2E8F0] rounded-xl p-8 text-center">
            <div className="w-11 h-11 rounded-lg bg-red-50 text-[#DC2626] flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h1 className="text-lg font-bold text-[#111827]">Something went wrong</h1>
            <p className="text-sm text-[#64748B] mt-2 leading-relaxed">
              Your local diagrams remain safely stored in IndexedDB. Reload the workspace to continue.
            </p>
            <p className="text-xs font-mono text-[#64748B] bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 mt-4 wrap-break-word">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#4F46E5] hover:bg-[#4338CA] rounded-lg transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Reload FlowCraft
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
