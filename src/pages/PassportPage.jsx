import React, { useState, useMemo } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../features/auth/useAuth.js';
import { useToast } from '../components/ui/Toast.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import {
  PassportCard,
  passportApi,
  formatMonthYear,
  formatCompletedDate,
} from '../features/passport/index.js';
import {
  ArrowLeft,
  Download,
  Share2,
  Check,
  Lock,
  Printer,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import '../styles/print.css';

/**
 * PassportPage renders the verified student Impact Passport.
 * Supports /passport/me and /passport/:id routes for both owners and external visitors.
 * Enforces privacy rules, prints cleanly for A4, and enables PDF downloads.
 */
export function PassportPage() {
  const { id } = useParams();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const toast = useToast();

  const targetUserId = id || 'me';
  const isUnauthenticatedMe = targetUserId === 'me' && !authLoading && !isAuthenticated;

  const [isCopied, setIsCopied] = useState(false);
  const [copyAnnouncement, setCopyAnnouncement] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);

  // Fetch real verified passport data
  const {
    data: passport,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['passport', targetUserId],
    queryFn: () => passportApi.getPassport(targetUserId),
    enabled: targetUserId !== 'me' || (!authLoading && isAuthenticated),
    retry: false,
    staleTime: 30000,
  });

  if (isUnauthenticatedMe) {
    return <Navigate to="/login?returnTo=/passport/me" replace />;
  }

  // Determine ownership
  const isOwner = useMemo(() => {
    if (!user) return false;
    if (targetUserId === 'me') return true;
    if (user.id === targetUserId || user.passportId === targetUserId) return true;
    if (passport && (user.id === passport.userId || user.passportId === passport.id)) return true;
    return Boolean(passport?.isOwner);
  }, [user, targetUserId, passport]);

  // Check if visitor is blocked by private status
  const isPrivateForVisitor = useMemo(() => {
    if (isOwner) return false;
    if (error?.code === 'PASSPORT_PRIVATE' || error?.message?.toLowerCase().includes('private')) {
      return true;
    }
    if (passport && passport.isPublic === false) {
      return true;
    }
    return false;
  }, [isOwner, error, passport]);

  // Copy Public Link handler
  const handleCopyLink = async () => {
    const passportKey = passport?.id || passport?.userId || targetUserId;
    const url = `${window.location.origin}/passport/${passportKey}`;

    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        // Fallback for older environments
        const textArea = document.createElement('textarea');
        textArea.value = url;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }

      setIsCopied(true);
      setCopyAnnouncement('Passport public link copied to clipboard.');
      toast?.success?.('Passport link copied to clipboard!');

      setTimeout(() => {
        setIsCopied(false);
        setCopyAnnouncement('');
      }, 3000);
    } catch {
      toast?.error?.('Failed to copy link to clipboard.');
    }
  };

  // Download PDF handler
  const handleDownloadPdf = async () => {
    setIsDownloading(true);
    try {
      const downloadId = passport?.userId || targetUserId;
      const blob = await passportApi.downloadPdf(downloadId);

      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `skillbridge-passport-${downloadId}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);

      toast?.success?.('Impact Passport PDF downloaded successfully.');
    } catch (err) {
      toast?.error?.(err.message || 'Failed to download PDF certificate.');
    } finally {
      setIsDownloading(false);
    }
  };

  // Print handler
  const handlePrint = () => {
    window.print();
  };

  // 1. Loading State
  if (isLoading) {
    return (
      <div
        className="mx-auto max-w-4xl space-y-6 py-6 px-4"
        aria-busy="true"
        aria-label="Loading Impact Passport"
      >
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-9 w-32" />
        </div>
        <div className="rounded-card border border-surface-border bg-ink p-6 space-y-6">
          <div className="flex items-center gap-4">
            <Skeleton className="h-16 w-16 rounded-chip bg-surface-mutedBg" />
            <div className="space-y-2 flex-1">
              <Skeleton className="h-6 w-48 bg-surface-mutedBg" />
              <Skeleton className="h-4 w-64 bg-sand/15" />
            </div>
          </div>
          <Skeleton className="h-20 w-full rounded-md bg-surface-mutedBg" />
          <Skeleton className="h-32 w-full rounded-md bg-surface-mutedBg" />
          <Skeleton className="h-20 w-full rounded-md bg-surface-mutedBg" />
        </div>
      </div>
    );
  }

  // 2. Private Passport View for Visitors
  if (isPrivateForVisitor) {
    return (
      <div
        data-testid="passport-private-visitor"
        className="mx-auto max-w-lg py-16 px-4 text-center space-y-5"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-surface-mutedBg text-surface-muted border border-surface-border">
          <Lock className="h-7 w-7 text-surface-heading" aria-hidden="true" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-surface-heading sm:text-3xl">
            This Passport is Private
          </h1>
          <p className="font-body text-sm text-surface-muted mt-2 leading-relaxed">
            The student has chosen to keep their verified record private. Only the student can view their credentials.
          </p>
        </div>
        <div className="pt-2">
          <Link to="/tasks">
            <Button variant="primary" size="md">
              Explore Available Tasks
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // 3. Error or Not Found State
  if (isError || !passport) {
    return (
      <div
        data-testid="passport-not-found"
        className="mx-auto max-w-lg py-16 px-4 text-center space-y-5"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-danger/10 text-danger dark:text-red-400 border border-danger/20">
          <AlertTriangle className="h-7 w-7" aria-hidden="true" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-surface-heading sm:text-3xl">
            Impact Passport Not Found
          </h1>
          <p className="font-body text-sm text-surface-muted mt-2 leading-relaxed">
            {error?.message || 'The requested passport record does not exist or may have been removed.'}
          </p>
        </div>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Try Again
          </Button>
          <Link to="/tasks">
            <Button variant="primary" size="sm">
              Explore Tasks
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // 4. Formatted values for PassportCard
  const formattedJoinedDate = formatMonthYear(passport.student?.joinedDate);
  const formattedTasks = (passport.tasks || []).map((t) => ({
    ...t,
    completedDate: formatCompletedDate(t.completedDate),
  }));

  const passportUrl = `${window.location.origin}/passport/${passport.id || passport.userId}`;

  return (
    <div
      data-testid="passport-page"
      className="passport-print-container mx-auto max-w-4xl space-y-6 py-6 px-4 sm:px-6"
    >
      {/* Screen Reader live region for copy announcements */}
      <div aria-live="polite" className="sr-only">
        {copyAnnouncement}
      </div>

      {/* Navigation and Actions Bar (hidden during printing) */}
      <div className="passport-actions-bar no-print flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to={isOwner ? '/dashboard' : '/tasks'}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-text hover:underline mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isOwner ? 'Back to Dashboard' : 'Explore Tasks'}</span>
          </Link>
          <h1 className="font-display text-2xl font-bold text-surface-heading sm:text-3xl">
            {isOwner ? 'My Impact Passport' : `${passport.student?.name}'s Impact Passport`}
          </h1>
          <p className="font-body text-xs text-surface-muted mt-0.5">
            Verified micro-task credentials, SDG contributions, and community endorsements.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Copy Link Button (Only when passport is public) */}
          {passport.isPublic && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopyLink}
              leftIcon={
                isCopied ? (
                  <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Share2 className="h-4 w-4 text-brand-text" aria-hidden="true" />
                )
              }
              aria-label={isCopied ? 'Link Copied - public passport URL' : 'Copy Link - public passport URL'}
            >
              {isCopied ? 'Link Copied!' : 'Copy Link'}
            </Button>
          )}

          {/* Download PDF Button */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleDownloadPdf}
            disabled={isDownloading}
            leftIcon={<Download className="h-4 w-4 text-brand-text" aria-hidden="true" />}
            aria-label={isDownloading ? 'Downloading - verified Impact Passport PDF' : 'Download PDF - verified Impact Passport'}
          >
            {isDownloading ? 'Downloading...' : 'Download PDF'}
          </Button>

          {/* Print Button */}
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={handlePrint}
            leftIcon={<Printer className="h-4 w-4" aria-hidden="true" />}
            aria-label="Print - verified Impact Passport"
          >
            Print
          </Button>
        </div>
      </div>

      {/* Private Reminder for Owner (hidden during printing) */}
      {!passport.isPublic && isOwner && (
        <div
          data-testid="passport-private-banner"
          className="passport-private-alert no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-card border border-amber/30 bg-amber/10 p-4 text-xs text-surface-heading"
        >
          <div className="flex items-start gap-2.5">
            <Lock className="h-4 w-4 text-amber shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-bold text-[#92400E] dark:text-[#FCD34D]">Your Impact Passport is Private</p>
              <p className="text-[#92400E] dark:text-[#FCD34D] mt-0.5">
                Only you can view this certificate. External visitors cannot access this link unless made public.
              </p>
            </div>
          </div>
          <Link
            to="/profile#privacy"
            className="inline-flex items-center gap-1.5 font-semibold text-brand-text hover:underline shrink-0"
          >
            <span>Change Privacy in Profile</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      )}

      {/* The Real Reused PassportCard */}
      <PassportCard
        name={passport.student?.name}
        passportId={passport.id}
        university={passport.student?.college}
        avatarUrl={passport.student?.avatarUrl}
        joinedDate={formattedJoinedDate}
        tasks={formattedTasks}
        totals={passport.totals}
        badges={passport.badges}
        topSkills={passport.topSkills}
        sdgBadges={passport.sdgBadges}
        organisationStamps={passport.organisationStamps}
        disclaimer={passport.disclaimer || 'Hours are estimates from task cards.'}
        showDownload={false}
        onDownload={handleDownloadPdf}
      />

      {/* Print-Only Verification Footer (@media print visible only) */}
      <div className="passport-print-footer text-center text-xs text-surface-muted">
        <p className="font-semibold">SkillBridge Verified Student Impact Passport</p>
        <p>Official Verification URL: {passportUrl}</p>
        <p className="mt-1 font-medium">Hours are estimates from task cards.</p>
      </div>
    </div>
  );
}

export default PassportPage;
