import React from 'react';
import { useAuth } from '../features/auth/useAuth.js';
import { Button } from '../components/ui/Button.jsx';
import { PlusCircle } from 'lucide-react';

export function RequesterPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Requester Hub
          </h1>
          <p className="mt-1 font-body text-sm text-surface-muted">
            Manage your organisation&apos;s micro-tasks and review student submissions.
          </p>
        </div>

        <Button variant="primary" leftIcon={<PlusCircle className="h-4 w-4" />}>
          Post New Task
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-card border border-teal/15 bg-white p-5 shadow-soft">
          <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
            Active Tasks
          </span>
          <p className="mt-2 font-display text-3xl font-extrabold text-ink">3</p>
        </div>

        <div className="rounded-card border border-teal/15 bg-white p-5 shadow-soft">
          <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
            Pending Submissions
          </span>
          <p className="mt-2 font-display text-3xl font-extrabold text-[#B45309]">2</p>
        </div>

        <div className="rounded-card border border-teal/15 bg-white p-5 shadow-soft">
          <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
            Approved Impact
          </span>
          <p className="mt-2 font-display text-3xl font-extrabold text-leaf">14</p>
        </div>
      </div>

      <div className="rounded-card border border-teal/15 bg-white p-6 shadow-soft">
        <h2 className="font-display text-lg font-bold text-ink">Active Task Postings</h2>
        <p className="mt-0.5 text-xs text-surface-muted">
          Students currently working on tasks for {user?.name || 'Your Organization'}
        </p>

        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between rounded-card border border-teal/10 bg-sand p-4">
            <div>
              <h3 className="font-display text-sm font-bold text-ink">Audit Campus Food Waste Data</h3>
              <p className="text-xs text-surface-muted">Assigned to Maya Lin &bull; Due in 2 days</p>
            </div>
            <span className="rounded-chip bg-teal-soft px-3 py-1 text-xs font-semibold text-teal">
              In Progress
            </span>
          </div>

          <div className="flex items-center justify-between rounded-card border border-teal/10 bg-sand p-4">
            <div>
              <h3 className="font-display text-sm font-bold text-ink">Design Flyer for Mental Health</h3>
              <p className="text-xs text-surface-muted">1 Applicant awaiting review</p>
            </div>
            <span className="rounded-chip bg-amber/15 px-3 py-1 text-xs font-semibold text-[#B45309]">
              Under Review
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RequesterPage;

