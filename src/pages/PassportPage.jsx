import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../features/auth/useAuth.js';
import { CoinChip } from '../components/ui/CoinChip.jsx';
import { Award, ShieldCheck, CheckCircle2, ArrowLeft, Clock } from 'lucide-react';

export function PassportPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const isOwner = user?.passportId === id || user?.id === id || id === 'me';
  const passportHolder = isOwner ? user?.name : 'Verified Campus Scholar';

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Dashboard</span>
      </Link>

      {/* Passport Certificate Card */}
      <div className="rounded-card border-2 border-teal/30 bg-white p-8 shadow-soft-lg sm:p-12 relative overflow-hidden">
        {/* Subtle decorative watermark */}
        <div className="absolute -right-8 -bottom-8 pointer-events-none opacity-5">
          <Award className="h-72 w-72 text-teal" />
        </div>

        <div className="border-b border-teal/15 pb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-chip bg-teal text-sand shadow-soft">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-teal">
                SkillBridge Verified Record
              </span>
              <h1 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
                Impact Passport
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-chip border border-leaf/30 bg-leaf/15 px-3 py-1 text-xs font-bold text-leaf">
              <ShieldCheck className="h-4 w-4" />
              <span>Verified by Campus Organisations</span>
            </span>
          </div>
        </div>

        {/* Passport details */}
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
              Holder Name
            </span>
            <p className="mt-1 font-display text-xl font-bold text-ink">
              {passportHolder || 'Maya Lin'}
            </p>
            <p className="text-xs text-surface-muted">
              {user?.university || 'State University'}
            </p>
          </div>

          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
              Passport Reference
            </span>
            <p className="mt-1 font-mono text-sm font-semibold text-teal">
              {id || user?.passportId || 'pass_maya_01'}
            </p>
            <p className="text-xs text-surface-muted">
              Status: Active &amp; in good standing
            </p>
          </div>
        </div>

        {/* Verified Micro-tasks list */}
        <div className="mt-8 border-t border-teal/15 pt-6">
          <h2 className="font-display text-lg font-bold text-ink">
            Completed &amp; Endorsed Micro-Tasks
          </h2>
          <p className="mt-0.5 text-xs text-surface-muted">
            Each entry represents a fixed-scope task verified by a campus organisation.
          </p>

          <div className="mt-4 space-y-3">
            <div className="rounded-card border border-teal/15 bg-sand p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <span className="rounded-chip bg-white px-2 py-0.5 text-[10px] font-semibold text-teal border border-teal/10">
                  Data &amp; Research
                </span>
                <h3 className="mt-1 font-display text-sm font-bold text-ink">
                  Audit Campus Food Waste Data
                </h3>
                <p className="text-xs text-surface-muted">
                  Endorsed by Campus Sustainability Office &bull; Oct 2026
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1 text-xs font-medium text-leaf">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Verified</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-chip bg-white px-2 py-0.5 text-[11px] font-semibold text-teal border border-teal/15">
                  <Clock className="h-3 w-3" />
                  <span>3h effort</span>
                </span>
                <CoinChip amount={20} size="sm" />
              </div>
            </div>

            <div className="rounded-card border border-teal/15 bg-sand p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <span className="rounded-chip bg-white px-2 py-0.5 text-[10px] font-semibold text-teal border border-teal/10">
                  Design &amp; Media
                </span>
                <h3 className="mt-1 font-display text-sm font-bold text-ink">
                  Student Wellbeing Circle Flyer
                </h3>
                <p className="text-xs text-surface-muted">
                  Endorsed by Student Wellbeing Center &bull; Oct 2026
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1 text-xs font-medium text-leaf">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Verified</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-chip bg-white px-2 py-0.5 text-[11px] font-semibold text-teal border border-teal/15">
                  <Clock className="h-3 w-3" />
                  <span>2h effort</span>
                </span>
                <CoinChip amount={20} size="sm" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PassportPage;

