import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Compass, Home, Search, HelpCircle } from 'lucide-react';

/**
 * Polished 404 Not Found Page
 */
export function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center p-4 sm:p-6 text-center">
      <div className="max-w-lg w-full rounded-card border border-surface-border bg-surface-card p-6 sm:p-8 shadow-soft">
        <div className="bg-brand-soft mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full text-brand-text">
          <Compass className="h-8 w-8 animate-spin-slow" aria-hidden="true" />
        </div>

        <Badge variant="teal" size="sm" className="mb-2 font-semibold">
          Error 404
        </Badge>

        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-surface-heading sm:text-3xl">
          Bridge Not Found
        </h1>

        <p className="font-body mt-3 text-sm leading-relaxed text-surface-muted sm:text-base">
          The page or route you are looking for does not exist or may have been moved.
          Let&apos;s get you back on track.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link to="/">
            <Button variant="primary" leftIcon={<Home className="h-4 w-4" />}>
              Return Home
            </Button>
          </Link>
          <Link to="/tasks">
            <Button variant="outline" leftIcon={<Search className="h-4 w-4" />}>
              Explore Tasks
            </Button>
          </Link>
          <Link to="/faq">
            <Button variant="ghost" leftIcon={<HelpCircle className="h-4 w-4" />}>
              View FAQ
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default NotFound;
