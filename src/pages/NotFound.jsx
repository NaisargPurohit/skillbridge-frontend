import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button.jsx';
import { Compass, Home, Search } from 'lucide-react';

/**
 * NotFound page (404)
 */
export function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center p-6 text-center">
      <div className="border-teal/20 max-w-lg rounded-card border bg-white p-8 shadow-soft">
        <div className="bg-teal-soft mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full text-teal">
          <Compass className="h-8 w-8 animate-spin-slow" aria-hidden="true" />
        </div>

        <span className="font-display text-4xl font-extrabold tracking-tight text-teal">
          404
        </span>

        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Bridge Not Found
        </h1>

        <p className="font-body mt-3 text-base leading-relaxed text-surface-muted">
          The page or route you are looking for doesn&apos;t seem to exist or may have been moved.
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
        </div>
      </div>
    </main>
  );
}

export default NotFound;

