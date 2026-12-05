import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { premiumApi } from '../features/premium/api/premiumApi.js';
import { useAuth } from '../features/auth/useAuth.js';
import { PremiumLockOverlay } from '../features/premium/components/PremiumLockOverlay.jsx';
import { Select } from '../components/ui/Select.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Textarea } from '../components/ui/Textarea.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import { ECONOMY } from '../config/economy.js';
import { API_EVENTS } from '../lib/api/client.js';
import {
  FileText,
  Sparkles,
  Copy,
  Check,
  ArrowLeft,
  Share2,
} from 'lucide-react';

const STYLE_OPTIONS = [
  { value: 'resume', label: 'Resume Bullets (Action & Impact)' },
  { value: 'linkedin', label: 'LinkedIn Summary' },
];

function getResumeErrorMessage(err) {
  switch (err?.code) {
    case 'NO_VERIFIED_WORK':
      return 'Complete at least one verified task first to generate a resume or LinkedIn draft.';
    case 'RATE_LIMITED':
    case 'AI_QUOTA':
      return err?.message || 'AI daily limit reached. Please try again later.';
    case 'VALIDATION_ERROR':
      return err?.message || 'Invalid draft style selected.';
    default:
      return err?.message || 'Failed to generate draft. Please try again.';
  }
}

const DEFAULT_RESUME_DRAFT = `• Engineered accessible campus audit visualization for BMS Sustainability Council using React and Tailwind CSS, reducing team audit reporting turnaround by 40% (SDG 12: Responsible Consumption).
• Collaborated with campus faculty lead to deliver fixed-scope micro-deliverable within 6 estimated hours, earning verified 5-star rating on verified Impact Passport.
• Implemented responsive UI components adhering strictly to WCAG 2.2 AA accessibility standards across 10+ campus testing devices.`;

const DEFAULT_LINKEDIN_DRAFT = `Active student contributor on SkillBridge building verified campus software and sustainability tools. Experienced in React, accessible frontend architecture, and UN SDG community alignment. Impact Passport verified across multiple campus organisations.`;

export function ResumeGeneratorPage() {
  const { user } = useAuth();
  const isPremium = Boolean(user?.isPremium);
  const toast = useToast();

  const [style, setStyle] = useState('resume');
  const [resumeText, setResumeText] = useState(DEFAULT_RESUME_DRAFT);
  const [linkedinText, setLinkedinText] = useState(DEFAULT_LINKEDIN_DRAFT);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedSection, setCopiedSection] = useState(null);

  const handleUnlock = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent(API_EVENTS.PREMIUM_REQUIRED, {
          detail: { feature: 'AI Resume & LinkedIn Bullet Generator' },
        })
      );
    }
  };

  const handleGenerate = async () => {
    if (!isPremium) {
      handleUnlock();
      return;
    }

    try {
      setIsGenerating(true);
      const res = await premiumApi.generateResumeBullets({ style });
      if (res?.resumeBullets) {
        setResumeText(res.resumeBullets);
      }
      if (res?.linkedinSummary) {
        setLinkedinText(res.linkedinSummary);
      }
      if (res?.draft) {
        if (style === 'linkedin') {
          setLinkedinText(res.draft);
        } else {
          setResumeText(res.draft);
        }
      }
      toast.success('Generated fresh draft bullets from your verified tasks!', 'Drafts Updated');
    } catch (err) {
      if (err?.code !== 'PREMIUM_REQUIRED') {
        toast.error(getResumeErrorMessage(err));
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async (section, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSection(section);
      toast.success(
        section === 'resume'
          ? 'Resume bullets copied to clipboard!'
          : 'LinkedIn summary copied to clipboard!'
      );
      setTimeout(() => setCopiedSection(null), 2500);
    } catch {
      toast.error('Unable to copy to clipboard.');
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-3 py-4 sm:px-6 sm:py-6">
      {/* Top Breadcrumb */}
      <div>
        <Link
          to="/profile"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to student profile</span>
        </Link>
      </div>

      {/* Header with single visible h1 */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-surface-heading sm:text-3xl">
            Resume &amp; LinkedIn Bullet Generator
          </h1>
          <p className="font-body text-xs text-surface-muted sm:text-sm">
            Transform your completed campus tasks and verified reviews into high-impact,
            action-oriented resume bullets.
          </p>
        </div>

        <div>
          {isPremium ? (
            <Badge variant="teal" size="lg">
              <Sparkles className="mr-1 h-3.5 w-3.5 text-brand-text" />
              AI Assistant Ready
            </Badge>
          ) : (
            <Badge variant="warning" size="lg">
              Generator Locked
            </Badge>
          )}
        </div>
      </div>

      {/* Generator Configuration Bar */}
      <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="w-full sm:w-80">
            <Select
              id="resume-format-select"
              label="Tone & Formatting Style"
              variant="light"
              options={STYLE_OPTIONS}
              value={style}
              onChange={(val) => setStyle(val)}
            />
          </div>

          <Button
            type="button"
            variant="primary"
            onClick={handleGenerate}
            isLoading={isGenerating}
            data-testid="generate-resume-btn"
            leftIcon={<Sparkles className="h-4 w-4 text-amber-300" />}
            className="w-full sm:w-auto"
          >
            Generate Fresh Drafts
          </Button>
        </div>
      </div>

      {/* Output Sections wrapped in PremiumLockOverlay for Free Users */}
      <PremiumLockOverlay
        isLocked={!isPremium}
        variant="light"
        cost={ECONOMY.PREMIUM_7_DAYS_COST}
        duration="7 days"
        title="Impact Resume & LinkedIn Generator"
        description="Unlock tailored action-impact bullet points and LinkedIn summaries grounded in your verified campus work."
        onUnlock={handleUnlock}
        className="space-y-6"
      >
        <div className="space-y-6">
          {/* Section 1: Resume Bullet Points */}
          <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-surface-border/60 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-brand-text" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-surface-heading">
                  Impact Resume Bullets
                </h2>
                <Badge variant="warning" size="sm">
                  AI-drafted
                </Badge>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleCopy('resume', resumeText)}
                  data-testid="copy-resume-btn"
                  leftIcon={
                    copiedSection === 'resume' ? (
                      <Check className="h-3.5 w-3.5 text-[#15803d] dark:text-green-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-surface-muted" />
                    )
                  }
                >
                  {copiedSection === 'resume' ? 'Copied!' : 'Copy Bullets'}
                </Button>
                <span className="sr-only" aria-live="polite">
                  {copiedSection === 'resume' ? 'Resume bullets copied to clipboard' : ''}
                </span>
              </div>
            </div>

            <p className="text-xs text-surface-muted">
              Edit text directly in the box below to customize before pasting into your resume:
            </p>

            <Textarea
              id="resume-bullets-textarea"
              variant="light"
              rows={5}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              aria-label="Editable Impact Resume Bullets"
            />
          </div>

          {/* Section 2: LinkedIn Summary & Headline */}
          <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-surface-border/60 pb-3">
              <div className="flex items-center gap-2">
                <Share2 className="h-4 w-4 text-brand-text" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-surface-heading">
                  LinkedIn About &amp; Project Summary
                </h2>
                <Badge variant="warning" size="sm">
                  AI-drafted
                </Badge>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleCopy('linkedin', linkedinText)}
                  data-testid="copy-linkedin-btn"
                  leftIcon={
                    copiedSection === 'linkedin' ? (
                      <Check className="h-3.5 w-3.5 text-[#15803d] dark:text-green-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-surface-muted" />
                    )
                  }
                >
                  {copiedSection === 'linkedin' ? 'Copied!' : 'Copy Summary'}
                </Button>
                <span className="sr-only" aria-live="polite">
                  {copiedSection === 'linkedin' ? 'LinkedIn summary copied to clipboard' : ''}
                </span>
              </div>
            </div>

            <p className="text-xs text-surface-muted">
              Headline and bio snippet summarizing your campus micro-work credentials:
            </p>

            <Textarea
              id="linkedin-summary-textarea"
              variant="light"
              rows={4}
              value={linkedinText}
              onChange={(e) => setLinkedinText(e.target.value)}
              aria-label="Editable LinkedIn Summary"
            />
          </div>
        </div>
      </PremiumLockOverlay>
    </div>
  );
}

export default ResumeGeneratorPage;

