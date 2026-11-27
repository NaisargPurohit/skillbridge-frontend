import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../lib/api/client.js';
import { queryKeys } from '../lib/api/query.js';
import { siteConfig, EFFECTIVE_DATE } from '../config/site.js';
import { Badge } from '../components/ui/Badge.jsx';
import { Card } from '../components/ui/Card.jsx';
import { Clock, Lock, UserCheck, Trash2, Download } from 'lucide-react';

const STATIC_RETENTION = {
  profileViews: '30 days before automatic deletion',
  chatSessions: '90 days for temporary support sessions',
  notifications: '60 days in user notification inbox',
  activeAccounts: 'Retained while account is active plus 365 days after last login',
  passportRecords: '5 years after graduation or last activity for verification',
  taskApplications: 'Deleted 30 days after task assignment concludes',
  auditLogs: '90 days for security review and anomaly detection',
  messages: '90 days after project signoff',
};

export function PrivacyPage() {
  const { data: retentionData } = useQuery({
    queryKey: queryKeys.privacy.retention,
    queryFn: async () => {
      try {
        const response = await apiClient.get('/api/privacy/retention');
        return response?.data || STATIC_RETENTION;
      } catch {
        return STATIC_RETENTION;
      }
    },
    staleTime: 1000 * 60 * 60, // 1 hour
  });

  const retention = retentionData || STATIC_RETENTION;

  return (
    <div className="mx-auto max-w-4xl space-y-12 py-12 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <section className="space-y-3">
        <Badge variant="teal" size="sm" className="font-semibold uppercase tracking-wider">
          Privacy Policy
        </Badge>
        <h1 className="font-display text-3xl font-extrabold text-ink sm:text-4xl">
          Your Privacy &amp; Data Protection
        </h1>
        <p className="text-xs text-surface-muted">
          Effective date: {EFFECTIVE_DATE} &bull; Strict educational privacy principles
        </p>
      </section>

      {/* Highlights */}
      <div className="grid gap-6 sm:grid-cols-2">
        <Card className="border-teal/15 bg-white p-6 shadow-soft space-y-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-chip bg-teal-soft text-teal">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="font-display text-lg font-bold text-ink">Single Secure Session Cookie</h2>
          <p className="text-sm leading-relaxed text-surface-muted">
            We use a single HTTP-only session cookie for authentication. No tokens are stored in browser
            local storage. We set zero tracking, analytics, or advertising cookies.
          </p>
        </Card>

        <Card className="border-teal/15 bg-white p-6 shadow-soft space-y-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-chip bg-teal-soft text-teal">
            <UserCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="font-display text-lg font-bold text-ink">Profile-View Behaviour</h2>
          <p className="text-sm leading-relaxed text-surface-muted">
            Your Impact Passport is public only when you share its link. Your personal dashboard,
            wallet history, email address, and task drafts are private to your session.
          </p>
        </Card>
      </div>

      {/* Main Content Sections */}
      <div className="space-y-8 text-sm leading-relaxed text-surface-muted">
        {/* Section 1: What is collected and why */}
        <section aria-labelledby="privacy-section-1" className="space-y-3">
          <h2 id="privacy-section-1" className="font-display text-xl font-bold text-ink">
            1. What We Collect and Why
          </h2>
          <p>
            We collect only the minimum information necessary to provide verified campus micro-work services:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Account identity:</strong> Your name, university email address, and academic department
              to verify campus affiliation and authenticate access.
            </li>
            <li>
              <strong>Skills &amp; interests:</strong> Self-selected skill tags and experience levels to match you with
              relevant campus tasks.
            </li>
            <li>
              <strong>Task deliverables &amp; links:</strong> External document URLs and deliverables submitted for task verification.
            </li>
            <li>
              <strong>Two-way feedback:</strong> Qualitative feedback and star ratings submitted upon task completion
              to compute reputation scores and badge qualifications.
            </li>
            <li>
              <strong>Security logs:</strong> Access timestamps and IP records used strictly to detect unauthorized access and protect campus accounts.
            </li>
          </ul>
        </section>

        {/* Section 2: Data Retention Numbers */}
        <section aria-labelledby="privacy-section-2" className="space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-teal" aria-hidden="true" />
            <h2 id="privacy-section-2" className="font-display text-xl font-bold text-ink">
              2. Data Retention Schedule
            </h2>
          </div>
          <p>
            We retain information only as long as necessary for educational verification and account integrity:
          </p>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-card border border-teal/15 bg-white p-4 shadow-soft">
              <span className="text-xs font-semibold uppercase text-teal">Profile Views</span>
              <p className="mt-1 font-semibold text-ink">{retention.profileViews || '30 days before automatic deletion'}</p>
            </div>
            <div className="rounded-card border border-teal/15 bg-white p-4 shadow-soft">
              <span className="text-xs font-semibold uppercase text-teal">Chat Sessions</span>
              <p className="mt-1 font-semibold text-ink">{retention.chatSessions || '90 days for temporary support sessions'}</p>
            </div>
            <div className="rounded-card border border-teal/15 bg-white p-4 shadow-soft">
              <span className="text-xs font-semibold uppercase text-teal">Notifications</span>
              <p className="mt-1 font-semibold text-ink">{retention.notifications || '60 days in user notification inbox'}</p>
            </div>
            <div className="rounded-card border border-teal/15 bg-white p-4 shadow-soft">
              <span className="text-xs font-semibold uppercase text-teal">Active Accounts</span>
              <p className="mt-1 font-semibold text-ink">{retention.activeAccounts}</p>
            </div>
            <div className="rounded-card border border-teal/15 bg-white p-4 shadow-soft">
              <span className="text-xs font-semibold uppercase text-teal">Security &amp; Audit Logs</span>
              <p className="mt-1 font-semibold text-ink">{retention.auditLogs}</p>
            </div>
            <div className="rounded-card border border-teal/15 bg-white p-4 shadow-soft">
              <span className="text-xs font-semibold uppercase text-teal">Impact Passport Records</span>
              <p className="mt-1 font-semibold text-ink">{retention.passportRecords}</p>
            </div>
          </div>
        </section>

        {/* Section 3: Profile Visibility & Sharing */}
        <section aria-labelledby="privacy-section-3" className="space-y-3">
          <h2 id="privacy-section-3" className="font-display text-xl font-bold text-ink">
            3. Profile-View Behaviour &amp; Visibility Controls
          </h2>
          <p>
            We uphold strict privacy defaults. Your private student dashboard, wallet balance, and draft
            submissions are never visible to other users or search engines.
          </p>
          <p>
            Your Impact Passport generates a unique public URL. When you share this URL with prospective employers
            or graduate admissions officers, they see verified task titles, endorsing organisations, and SDG metrics.
            They do not see your private account details or financial stakes.
          </p>
        </section>

        {/* Section 4: Export and Deletion */}
        <section aria-labelledby="privacy-section-4" className="space-y-4">
          <h2 id="privacy-section-4" className="font-display text-xl font-bold text-ink">
            4. How to Export or Delete Your Data
          </h2>
          <p>
            Under university privacy standards and applicable regulations, you have full authority over your data:
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="border-teal/15 bg-white p-5 space-y-2">
              <div className="flex items-center gap-2 font-display text-base font-bold text-ink">
                <Download className="h-4 w-4 text-teal" aria-hidden="true" />
                <span>Data Export</span>
              </div>
              <p className="text-xs text-surface-muted leading-relaxed">
                You can download an archive of your profile, task history, and Impact Passport records.
                Visit your account settings or submit a request to our privacy desk.
              </p>
            </Card>

            <Card className="border-teal/15 bg-white p-5 space-y-2">
              <div className="flex items-center gap-2 font-display text-base font-bold text-ink">
                <Trash2 className="h-4 w-4 text-danger" aria-hidden="true" />
                <span>Account Deletion</span>
              </div>
              <p className="text-xs text-surface-muted leading-relaxed">
                You may request complete account deletion at any time. When deleted, personal profiles,
                application records, and session cookies are immediately expunged from production systems.
              </p>
            </Card>
          </div>
          <p className="text-xs text-surface-muted">
            To submit an export or deletion request, contact our Data Protection Officer at{' '}
            <a
              href={`mailto:${siteConfig.contact.privacyEmail}`}
              className="font-semibold text-teal hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
            >
              {siteConfig.contact.privacyEmail}
            </a>{' '}
            or visit the{' '}
            <a
              href="/contact"
              className="font-semibold text-teal hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
            >
              Contact page
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}

export default PrivacyPage;
