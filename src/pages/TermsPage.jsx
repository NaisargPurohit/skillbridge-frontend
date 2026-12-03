import React from 'react';
import { ECONOMY } from '../config/economy.js';
import { EFFECTIVE_DATE } from '../config/site.js';
import { Badge } from '../components/ui/Badge.jsx';
import { Card } from '../components/ui/Card.jsx';
import { ShieldCheck } from 'lucide-react';

export function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-10 py-12 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <section className="space-y-3">
        <Badge variant="teal" size="sm" className="font-semibold uppercase tracking-wider">
          Terms of Service
        </Badge>
        <h1 className="font-display text-3xl font-extrabold text-surface-heading sm:text-4xl">
          Platform Terms &amp; Student Honor Code
        </h1>
        <p className="text-xs text-surface-muted">
          Effective date: {EFFECTIVE_DATE} &bull; Governed by campus academic honor policies
        </p>
      </section>

      {/* Summary Box */}
      <Card className="border-surface-border bg-surface-card p-6 shadow-soft space-y-3">
        <div className="flex items-center gap-2 text-brand-text">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          <h2 className="font-display text-base font-bold text-surface-heading">Summary in Plain Language</h2>
        </div>
        <p className="text-sm leading-relaxed text-surface-muted">
          SkillBridge is an educational micro-work platform for students and verified campus organisations.
          SkillCoins have zero cash value and cannot be bought. The platform does not process financial payments
          and does not host direct file uploads. Deliverables must be your own work. AI drafts must be verified by you.
          Campus moderators may remove content that breaches community standards.
        </p>
      </Card>

      {/* Structured Sections */}
      <div className="space-y-8 text-sm leading-relaxed text-surface-muted">
        {/* Section 1 */}
        <section aria-labelledby="terms-section-1" className="space-y-2">
          <h2 id="terms-section-1" className="font-display text-lg font-bold text-surface-heading">
            1. Nature of SkillCoins &amp; Virtual Economy
          </h2>
          <p>
            SkillCoins are virtual campus recognition tokens. SkillCoins have no cash value and cannot be bought
            or redeemed for currency. They exist only to recognise student contributions and grant access to platform features.
          </p>
          <ul className="list-disc pl-5 space-y-1 mt-2">
            <li>
              <strong>Welcome grant:</strong> Students receive {ECONOMY.INITIAL_WELCOME_COINS} coins upon registration.
            </li>
            <li>
              <strong>Task rewards:</strong> Students receive +{ECONOMY.TASK_COMPLETED_REWARD} coins when a requester accepts their deliverable.
            </li>
            <li>
              <strong>Quality bonus:</strong> A rating of 4 stars or higher awards an extra +{ECONOMY.RATING_BONUS_REWARD} coins.
            </li>
            <li>
              <strong>Paid-task stake:</strong> Applying for a paid task uses a {ECONOMY.PAID_WORK_CLAIM_STAKE}-coin stake. This stake is returned in full if you are not selected.
            </li>
            <li>
              <strong>Premium membership:</strong> Premium access costs {ECONOMY.PREMIUM_7_DAYS_COST} coins for 7 days or {ECONOMY.PREMIUM_30_DAYS_COST} coins for 30 days. Premium is earned through work, never bought with money.
            </li>
          </ul>
        </section>

        {/* Section 2 */}
        <section aria-labelledby="terms-section-2" className="space-y-2">
          <h2 id="terms-section-2" className="font-display text-lg font-bold text-surface-heading">
            2. No Financial Payments
          </h2>
          <p>
            SkillBridge does not process financial transactions. The platform never handles cash, credit cards,
            or banking wires. Any financial remuneration arranged between independent campus organisations
            and students occurs entirely outside the platform and is not managed by SkillBridge.
          </p>
        </section>

        {/* Section 3 */}
        <section aria-labelledby="terms-section-3" className="space-y-2">
          <h2 id="terms-section-3" className="font-display text-lg font-bold text-surface-heading">
            3. No Direct File Uploads
          </h2>
          <p>
            SkillBridge does not provide file storage or upload hosting. Deliverables must be submitted using
            external links to authorized services (such as Google Drive, GitHub, or Figma). Students remain
            in control of their document access permissions and intellectual property.
          </p>
        </section>

        {/* Section 4 */}
        <section aria-labelledby="terms-section-4" className="space-y-2">
          <h2 id="terms-section-4" className="font-display text-lg font-bold text-surface-heading">
            4. Task Scopes &amp; Estimated Hours
          </h2>
          <p>
            Hours displayed on task cards are estimated guidelines. They reflect anticipated effort agreed upon
            in the task scope clarity card. Task hours are not timesheet entries or clocked labor records.
            Requesters may not demand work exceeding the defined deliverable and acceptance criteria.
          </p>
        </section>

        {/* Section 5 */}
        <section aria-labelledby="terms-section-5" className="space-y-2">
          <h2 id="terms-section-5" className="font-display text-lg font-bold text-surface-heading">
            5. Two-Way Blind Reviews
          </h2>
          <p>
            Feedback on SkillBridge is blind and reciprocal. Neither the student nor the requester can view
            the other party&apos;s evaluation until both parties submit their review, or until 7 days pass.
            Reviews must be honest, constructive, and free from personal harassment.
          </p>
        </section>

        {/* Section 6 */}
        <section aria-labelledby="terms-section-6" className="space-y-2">
          <h2 id="terms-section-6" className="font-display text-lg font-bold text-surface-heading">
            6. Academic Integrity &amp; AI Drafts
          </h2>
          <p>
            Students must submit authentic work. Where AI tools are permitted by a task description, AI drafts
            must be reviewed and verified by the student prior to submission. The student is personally responsible
            for the accuracy, safety, and originality of all submitted work.
          </p>
        </section>

        {/* Section 7 */}
        <section aria-labelledby="terms-section-7" className="space-y-2">
          <h2 id="terms-section-7" className="font-display text-lg font-bold text-surface-heading">
            7. Moderation &amp; Content Removal
          </h2>
          <p>
            Campus moderators and administrators retain the right to review listings, deliverables, and user profiles.
            Moderators may remove content, cancel active tasks, or terminate accounts that violate university honor
            codes, safety standards, or copyright laws.
          </p>
        </section>

        {/* Section 8 */}
        <section aria-labelledby="terms-section-8" className="space-y-2">
          <h2 id="terms-section-8" className="font-display text-lg font-bold text-surface-heading">
            8. Governing Campus Policies
          </h2>
          <p>
            SkillBridge operates in partnership with university educational policies. Misconduct on the platform
            may be referred to campus student affairs or academic integrity committees in accordance with university bylaws.
          </p>
        </section>

        {/* Section 9 */}
        <section aria-labelledby="terms-section-9" className="space-y-2">
          <h2 id="terms-section-9" className="font-display text-lg font-bold text-surface-heading">
            9. Cookies &amp; Session Integrity
          </h2>
          <p>
            SkillBridge uses one essential httpOnly token session cookie for account authentication and one preference cookie (sb_cookie_consent) that remembers you dismissed the notice. A non-identifying theme preference (sb_theme) is stored in browser local storage (not a cookie, and never sent to a server). No tracking or advertising cookies are ever used.
          </p>
        </section>
      </div>
    </div>
  );
}

export default TermsPage;
