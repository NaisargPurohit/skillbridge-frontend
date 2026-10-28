import React from 'react';
import { Compass, Shield } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-12 py-12 px-4 sm:px-6">
      <div className="text-center">
        <span className="text-xs font-semibold uppercase tracking-wider text-teal">Our Mission</span>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-ink sm:text-4xl">
          Building the Bridge Between Potential and Real Impact
        </h1>
        <p className="mt-4 font-body text-base text-surface-muted max-w-2xl mx-auto leading-relaxed">
          SkillBridge was founded to replace unpaid, unstructured student busywork with clear,
          bounded micro-tasks. We empower campus communities to accomplish real goals while students
          earn virtual recognition and build a verifiable portfolio.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-card border border-teal/15 bg-white p-6 shadow-soft">
          <div className="bg-teal-soft mb-3 flex h-10 w-10 items-center justify-center rounded-chip text-teal">
            <Compass className="h-5 w-5" />
          </div>
          <h2 className="font-display text-lg font-bold text-ink">Scope Clarity First</h2>
          <p className="mt-2 text-sm text-surface-muted leading-relaxed">
            Every project has predefined deliverables, estimated hours, and zero scope creep.
            Students know exactly what to do and when they are finished.
          </p>
        </div>

        <div className="rounded-card border border-teal/15 bg-white p-6 shadow-soft">
          <div className="bg-leaf/15 mb-3 flex h-10 w-10 items-center justify-center rounded-chip text-leaf">
            <Shield className="h-5 w-5" />
          </div>
          <h2 className="font-display text-lg font-bold text-ink">Verifiable Endorsements</h2>
          <p className="mt-2 text-sm text-surface-muted leading-relaxed">
            Instead of self-reported resumes, every completed task is signed off by a verified campus
            organisation and permanently recorded on the student&apos;s Impact Passport.
          </p>
        </div>
      </div>
    </div>
  );
}

export default AboutPage;

