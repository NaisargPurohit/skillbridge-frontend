import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiClient } from '../lib/api/client.js';
import { queryKeys } from '../lib/api/query.js';
import { useAuth } from '../features/auth/useAuth.js';
import { siteConfig, EFFECTIVE_DATE } from '../config/site.js';
import { Badge } from '../components/ui/Badge.jsx';
import { Card } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Dialog } from '../components/ui/Dialog.jsx';
import { Input } from '../components/ui/Input.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import {
  Clock,
  Lock,
  UserCheck,
  Trash2,
  Download,
  AlertCircle,
  Eye,
  ShieldCheck,
} from 'lucide-react';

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
  const { user, isAuthenticated, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  // Export & Delete Modal States
  const [isExporting, setIsExporting] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteConfirmation, setDeleteConfirmation] = useState('');
  const [deleteError, setDeleteError] = useState('');

  // 1. Data Retention Query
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
    staleTime: 1000 * 60 * 60,
  });

  // 2. Disclosures Query
  const { data: disclosuresData } = useQuery({
    queryKey: queryKeys.privacy.disclosures,
    queryFn: async () => {
      try {
        const response = await apiClient.get('/api/privacy/disclosures');
        return response?.data || null;
      } catch {
        return null;
      }
    },
    staleTime: 1000 * 60 * 60,
  });

  const retention = retentionData || STATIC_RETENTION;
  const disclosureText =
    disclosuresData?.disclosure ||
    disclosuresData?.text ||
    'When you view a student profile on SkillBridge as a verified requester, your verified organisation name is visible to that student in their profile view insights. Individual accounts and personal names are never revealed. Profile view records are retained for 30 days before automatic deletion.';

  // 3. Export Data Handler
  const handleExportData = async () => {
    try {
      setIsExporting(true);
      const res = await apiClient.get('/api/privacy/export');
      const exportData = res?.data ?? res;

      // Trigger client file download
      const jsonStr = JSON.stringify(exportData, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `skillbridge-data-export-${user?.id || 'me'}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success('Your complete personal data archive has been downloaded.', 'Data Exported');
    } catch (err) {
      toast.error(err?.message || 'Failed to generate data export. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  // 4. Delete Account Mutation
  const deleteAccountMutation = useMutation({
    mutationFn: async () => {
      setDeleteError('');
      return apiClient.post('/api/privacy/delete-account', {
        password: deletePassword,
        confirm: deleteConfirmation.trim(),
        confirmation: deleteConfirmation.trim(),
      });
    },
    onSuccess: () => {
      toast.success('Your account has been deleted and personal data anonymised.', 'Account Deleted');
      setIsDeleteModalOpen(false);
      setDeletePassword('');
      setDeleteConfirmation('');
      setDeleteError('');
      if (logout) logout();
      navigate('/');
    },
    onError: (err) => {
      if (err?.code === 'ACTIVE_WORK') {
        setDeleteError(
          'Cannot delete account while you have active tasks or reviews in progress. Complete or withdraw them first.'
        );
      } else if (err?.code === 'VALIDATION_ERROR') {
        setDeleteError('Please type "DELETE" and enter your password to confirm account deletion.');
      } else if (err?.code === 'INVALID_CREDENTIALS') {
        setDeleteError('Incorrect password. Please re-enter your current account password.');
      } else {
        setDeleteError(err?.message || 'Failed to delete account. Please try again.');
      }
    },
  });

  const handleDeleteSubmit = (e) => {
    e.preventDefault();
    if (deleteConfirmation.trim() !== 'DELETE') {
      setDeleteError('You must type "DELETE" in all capitals to confirm.');
      return;
    }
    deleteAccountMutation.mutate();
  };

  return (
    <div className="mx-auto max-w-4xl space-y-12 py-12 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <section className="space-y-3">
        <Badge variant="teal" size="sm" className="font-semibold uppercase tracking-wider">
          Privacy Policy
        </Badge>
        <h1 className="font-display text-3xl font-extrabold text-surface-heading sm:text-4xl">
          Your Privacy &amp; Data Protection
        </h1>
        <p className="text-xs text-surface-muted">
          Effective date: {EFFECTIVE_DATE} &bull; Strict educational privacy principles
        </p>
      </section>

      {/* Highlights */}
      <div className="grid gap-6 sm:grid-cols-2">
        <Card className="border-surface-border bg-surface-card p-6 shadow-soft space-y-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-chip bg-brand-soft text-brand-text">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="font-display text-lg font-bold text-surface-heading">Single Secure Session Cookie</h2>
          <p className="text-sm leading-relaxed text-surface-muted">
            We use one essential httpOnly token session cookie for authentication and one preference cookie (sb_cookie_consent) that remembers you dismissed the notice. No tokens or personal data are stored in browser local storage; we only store your non-identifying light/dark theme preference (sb_theme) in browser local storage so your visual choice persists across visits (never a cookie, and never sent to a server). We set zero tracking or advertising cookies.
          </p>
        </Card>

        <Card className="border-surface-border bg-surface-card p-6 shadow-soft space-y-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-chip bg-brand-soft text-brand-text">
            <UserCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="font-display text-lg font-bold text-surface-heading">Profile-View Behaviour</h2>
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
          <h2 id="privacy-section-1" className="font-display text-xl font-bold text-surface-heading">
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
            <Clock className="h-5 w-5 text-brand-text" aria-hidden="true" />
            <h2 id="privacy-section-2" className="font-display text-xl font-bold text-surface-heading">
              2. Data Retention Schedule
            </h2>
          </div>
          <p>
            We retain information only as long as necessary for educational verification and account integrity:
          </p>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-card border border-surface-border bg-surface-card p-4 shadow-soft">
              <span className="text-xs font-semibold uppercase text-brand-text">Profile Views</span>
              <p className="mt-1 font-semibold text-surface-heading">{retention.profileViews || '30 days before automatic deletion'}</p>
            </div>
            <div className="rounded-card border border-surface-border bg-surface-card p-4 shadow-soft">
              <span className="text-xs font-semibold uppercase text-brand-text">Chat Sessions</span>
              <p className="mt-1 font-semibold text-surface-heading">{retention.chatSessions || '90 days for temporary support sessions'}</p>
            </div>
            <div className="rounded-card border border-surface-border bg-surface-card p-4 shadow-soft">
              <span className="text-xs font-semibold uppercase text-brand-text">Notifications</span>
              <p className="mt-1 font-semibold text-surface-heading">{retention.notifications || '60 days in user notification inbox'}</p>
            </div>
            <div className="rounded-card border border-surface-border bg-surface-card p-4 shadow-soft">
              <span className="text-xs font-semibold uppercase text-brand-text">Active Accounts</span>
              <p className="mt-1 font-semibold text-surface-heading">{retention.activeAccounts}</p>
            </div>
            <div className="rounded-card border border-surface-border bg-surface-card p-4 shadow-soft">
              <span className="text-xs font-semibold uppercase text-brand-text">Security &amp; Audit Logs</span>
              <p className="mt-1 font-semibold text-surface-heading">{retention.auditLogs}</p>
            </div>
            <div className="rounded-card border border-surface-border bg-surface-card p-4 shadow-soft">
              <span className="text-xs font-semibold uppercase text-brand-text">Impact Passport Records</span>
              <p className="mt-1 font-semibold text-surface-heading">{retention.passportRecords}</p>
            </div>
          </div>
        </section>

        {/* Section 3: Profile Visibility & Organisation Disclosures */}
        <section aria-labelledby="privacy-section-3" className="space-y-4">
          <div className="flex items-center gap-2">
            <Eye className="h-5 w-5 text-brand-text" aria-hidden="true" />
            <h2 id="privacy-section-3" className="font-display text-xl font-bold text-surface-heading">
              3. Profile-View Behaviour &amp; Visibility Controls
            </h2>
          </div>
          <p>
            We uphold strict privacy defaults. Your private student dashboard, wallet balance, and draft
            submissions are never visible to other users or search engines.
          </p>

          {/* Plain Language Organisation Disclosure Box */}
          <div
            data-testid="privacy-disclosure-box"
            className="rounded-card border border-surface-border bg-brand-soft p-4 space-y-2 text-surface-heading"
          >
            <div className="flex items-center gap-2 font-display text-sm font-bold text-brand-text">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Campus Organisation Visibility Transparency</span>
            </div>
            <p className="text-xs text-[#4B5563] dark:text-surface-muted leading-relaxed">
              {disclosureText}
            </p>
            <div className="pt-1 text-[11px] text-[#4B5563] dark:text-surface-muted italic">
              Matching algorithms strictly exclude protected attributes (gender, caste, religion, college year, grades) by design.
            </div>
          </div>
        </section>

        {/* Section 4: Export and Deletion */}
        <section aria-labelledby="privacy-section-4" className="space-y-4">
          <h2 id="privacy-section-4" className="font-display text-xl font-bold text-surface-heading">
            4. How to Export or Delete Your Data
          </h2>
          <p>
            Under university privacy standards and applicable data protection regulations, you have full authority over your data:
          </p>
          <div className="grid gap-6 sm:grid-cols-2">
            {/* Export Card */}
            <Card className="border-surface-border bg-surface-card p-5 space-y-3 shadow-soft flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2 font-display text-base font-bold text-surface-heading">
                  <Download className="h-4 w-4 text-brand-text" aria-hidden="true" />
                  <span>Download My Data (JSON)</span>
                </div>
                <p className="text-xs text-surface-muted leading-relaxed">
                  Download a complete, machine-readable JSON archive of your personal profile, registered skills,
                  task applications, submissions, mutual reviews, and SkillCoins ledger.
                </p>
              </div>

              <div className="pt-2">
                {isAuthenticated ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExportData}
                    isLoading={isExporting}
                    data-testid="export-data-btn"
                    leftIcon={<Download className="h-3.5 w-3.5" aria-hidden="true" />}
                  >
                    Export My Data
                  </Button>
                ) : (
                  <Link to="/login" className="text-xs font-semibold text-brand-text hover:underline">
                    Log in to download your data &rarr;
                  </Link>
                )}
              </div>
            </Card>

            {/* Deletion Card */}
            <Card className="border-danger/20 bg-surface-card p-5 space-y-3 shadow-soft flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2 font-display text-base font-bold text-danger dark:text-red-400">
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Delete My Account</span>
                </div>
                <p className="text-xs text-surface-muted leading-relaxed">
                  Permanently delete your account and anonymize all personal data. All active profile entries and session cookies
                  will be removed immediately.
                </p>
              </div>

              <div className="pt-2">
                {isAuthenticated ? (
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      setDeleteError('');
                      setIsDeleteModalOpen(true);
                    }}
                    data-testid="delete-account-btn"
                    leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                  >
                    Delete Account
                  </Button>
                ) : (
                  <Link to="/login" className="text-xs font-semibold text-danger dark:text-red-400 hover:underline">
                    Log in to manage account &rarr;
                  </Link>
                )}
              </div>
            </Card>
          </div>

          <p className="text-xs text-surface-muted pt-2">
            Questions regarding data privacy? Contact our Data Protection Officer at{' '}
            <a
              href={`mailto:${siteConfig.contact.privacyEmail}`}
              className="font-semibold text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
            >
              {siteConfig.contact.privacyEmail}
            </a>{' '}
            or visit our{' '}
            <a
              href="/contact"
              className="font-semibold text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
            >
              Contact page
            </a>
            .
          </p>
        </section>
      </div>

      {/* Delete Account Confirmation Dialog */}
      <Dialog
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setDeleteError('');
        }}
        title="Permanently Delete Account & Anonymize Data"
        description="Permanent removal of your SkillBridge profile"
        size="md"
      >
        <form onSubmit={handleDeleteSubmit} className="space-y-4">
          <div className="rounded-md border border-danger/30 bg-danger/10 p-3 text-xs text-danger dark:text-red-400 space-y-1">
            <p className="font-bold">Warning: This action is permanent and cannot be undone.</p>
            <p>
              Your personal profile, contact information, and active application records will be deleted.
              Verified past task certifications will be detached and anonymized.
            </p>
          </div>

          <div className="space-y-1">
            <Input
              type="password"
              id="delete-password-input"
              label="Account Password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              placeholder="Enter your current password"
              required
              disabled={deleteAccountMutation.isPending}
            />
          </div>

          <div className="space-y-1">
            <Input
              type="text"
              id="delete-confirm-input"
              label='Type "DELETE" to confirm'
              value={deleteConfirmation}
              onChange={(e) => setDeleteConfirmation(e.target.value)}
              placeholder="DELETE"
              required
              disabled={deleteAccountMutation.isPending}
            />
            <p className="text-[11px] text-[#4B5563] dark:text-surface-muted">Must be capitalized &quot;DELETE&quot; to proceed.</p>
          </div>

          {deleteError && (
            <div
              role="alert"
              className="rounded-md border border-danger/30 bg-danger/10 p-3 text-xs text-danger dark:text-red-400 flex items-center gap-2"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{deleteError}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-surface-border">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setIsDeleteModalOpen(false);
                setDeleteError('');
              }}
              disabled={deleteAccountMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="danger"
              size="sm"
              isLoading={deleteAccountMutation.isPending}
              disabled={deleteConfirmation.trim() !== 'DELETE' || deleteAccountMutation.isPending}
              data-testid="confirm-delete-account-btn"
            >
              Permanently Delete Account
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}

export default PrivacyPage;
