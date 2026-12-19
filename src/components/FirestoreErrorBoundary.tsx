import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw, ShieldAlert } from 'lucide-react';

interface FirestoreErrorBoundaryProps {
  children: ReactNode;
  sectionLabel?: string;
}

interface FirestoreErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export default class FirestoreErrorBoundary extends Component<
  FirestoreErrorBoundaryProps,
  FirestoreErrorBoundaryState
> {
  state: FirestoreErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): FirestoreErrorBoundaryState {
    let readable = 'Something gentle interrupted our connection to Our Secret Little Space.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string };
      if (parsed.error && parsed.error.toLowerCase().includes('permission')) {
        readable =
          'Your signed-in Google account does not have permission for this item yet. Please verify your email or ask the owner to approve access.';
      } else if (parsed.error) {
        readable = parsed.error;
      }
    } catch {
      if (error.message) readable = error.message;
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(
      `FirestoreErrorBoundary (${this.props.sectionLabel || 'Firebase'}):`,
      error,
      info.componentStack
    );
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-8 max-w-2xl rounded-3xl border border-[#DDA8BE] bg-[#FFFDF5]/95 p-6 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F8DDE8] text-[#9C5C78]">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="font-display mt-3 text-xl font-semibold text-[#3E2E52]">
            {this.props.sectionLabel || 'Our Secret Little Space'} Notice
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#6A577F]">{this.state.message}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#80669F] px-4 py-2 text-xs font-semibold text-[#FFFDF5]"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Try Again</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
