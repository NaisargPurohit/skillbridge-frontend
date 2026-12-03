import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { OrganisationManager } from '../features/requester/index.js';

/**
 * RequesterOrganisationPage provides the organisation management view.
 * Displays verification status (verified, pending, rejected with reason) and editing form.
 */
export function RequesterOrganisationPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Link
          to="/requester"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-text hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Requester Hub
        </Link>
      </div>

      <div className="border-b border-surface-border pb-4">
        <h1 className="font-display text-2xl font-bold tracking-tight text-surface-heading sm:text-3xl">
          Organisation Verification &amp; Profile
        </h1>
        <p className="font-body text-xs text-surface-muted mt-1">
          Campus administrators verify host organisations to guarantee legitimate task scopes and protect student credentials.
        </p>
      </div>

      <OrganisationManager />
    </div>
  );
}

export default RequesterOrganisationPage;

