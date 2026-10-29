import React from 'react';
import { Button } from '../components/ui/Button.jsx';

export function AdminPage() {

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Admin Console
        </h1>
        <p className="mt-1 font-body text-sm text-surface-muted">
          Campus network controls, organization verification, and platform integrity.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-card border border-teal/15 bg-white p-5 shadow-soft">
          <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
            Total Students
          </span>
          <p className="mt-2 font-display text-3xl font-extrabold text-ink">1,420</p>
        </div>

        <div className="rounded-card border border-teal/15 bg-white p-5 shadow-soft">
          <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
            Campus Orgs
          </span>
          <p className="mt-2 font-display text-3xl font-extrabold text-teal">38</p>
        </div>

        <div className="rounded-card border border-teal/15 bg-white p-5 shadow-soft">
          <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
            Active Tasks
          </span>
          <p className="mt-2 font-display text-3xl font-extrabold text-ink">92</p>
        </div>

        <div className="rounded-card border border-teal/15 bg-white p-5 shadow-soft">
          <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
            Circulating Coins
          </span>
          <p className="mt-2 font-display text-3xl font-extrabold text-[#B45309]">84.5k</p>
        </div>
      </div>

      <div className="rounded-card border border-teal/15 bg-white p-6 shadow-soft">
        <h2 className="font-display text-lg font-bold text-ink">Organization Verifications</h2>
        <p className="mt-0.5 text-xs text-surface-muted">
          Pending requests from student clubs and campus departments to post tasks
        </p>

        <div className="mt-4 divide-y divide-teal/10">
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-semibold text-ink">Robotics &amp; AI Club</p>
              <p className="text-xs text-surface-muted">Submitted by faculty advisor &bull; 2 days ago</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                Review Details
              </Button>
              <Button variant="primary" size="sm">
                Approve
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-semibold text-ink">University Library Archives</p>
              <p className="text-xs text-surface-muted">Campus Department &bull; Yesterday</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                Review Details
              </Button>
              <Button variant="primary" size="sm">
                Approve
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminPage;

