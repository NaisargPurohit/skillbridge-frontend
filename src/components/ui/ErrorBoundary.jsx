import React from 'react';
import { Button } from './Button.jsx';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';

/**
 * ErrorBoundary catches rendering exceptions in its subtree,
 * providing a graceful fallback UI without crashing the entire app.
 */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
    console.error('SkillBridge ErrorBoundary caught an unhandled error:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div
          role="alert"
          aria-live="assertive"
          className="flex min-h-[50vh] flex-col items-center justify-center p-6 text-center"
        >
          <div className="max-w-lg rounded-card border border-surface-border bg-surface-card p-8 shadow-soft">
            <div className="bg-amber/15 mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full text-[#B45309] dark:text-[#FCD34D]">
              <AlertTriangle className="h-8 w-8 text-amber" aria-hidden="true" />
            </div>

            <h2 className="mb-2 font-display text-2xl font-bold text-surface-heading">
              Something didn&apos;t go as planned
            </h2>

            <p className="font-body text-sm leading-relaxed text-surface-muted">
              We encountered an unexpected issue while loading this page. Don&apos;t worry—your progress
              and SkillCoins are safe.
            </p>

            {this.state.error && process.env.NODE_ENV !== 'production' && (
              <pre className="mt-4 max-h-32 overflow-auto rounded-card bg-surface-mutedBg p-3 text-left font-mono text-xs text-danger dark:text-red-400 dark:text-red-300">
                {this.state.error.message || String(this.state.error)}
              </pre>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button
                variant="primary"
                onClick={this.handleReset}
                leftIcon={<RotateCcw className="h-4 w-4" />}
              >
                Try Again
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  window.location.href = '/';
                }}
                leftIcon={<Home className="h-4 w-4" />}
              >
                Return Home
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

