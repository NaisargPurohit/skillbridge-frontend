import React from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../config/site.js';
import { Badge } from '../components/ui/Badge.jsx';
import { Card } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { CheckCircle2, AlertTriangle, Mail, ArrowRight, Eye, Monitor, Keyboard } from 'lucide-react';

export function AccessibilityPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-12 py-12 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <section className="space-y-3">
        <Badge variant="teal" size="sm" className="font-semibold uppercase tracking-wider">
          Accessibility Statement
        </Badge>
        <h1 className="font-display text-3xl font-extrabold text-surface-heading sm:text-4xl">
          Commitment to Inclusive Digital Access
        </h1>
        <p className="text-xs text-surface-muted">
          Conformance Target: Web Content Accessibility Guidelines (WCAG) 2.2 Level AA
        </p>
      </section>

      {/* Overview */}
      <Card className="border-surface-border bg-surface-card p-6 shadow-soft space-y-3">
        <h2 className="font-display text-lg font-bold text-surface-heading">Our Commitment</h2>
        <p className="text-sm leading-relaxed text-surface-muted">
          SkillBridge is dedicated to ensuring campus micro-work is accessible to students, faculty, and
          community partners of all abilities. We design, test, and audit all interfaces against the
          W3C Web Content Accessibility Guidelines (WCAG) 2.2 Level AA standards.
        </p>
      </Card>

      {/* Implemented Features */}
      <section aria-labelledby="features-heading" className="space-y-6">
        <div>
          <h2 id="features-heading" className="font-display text-xl font-bold text-surface-heading">
            Key Accessibility Features
          </h2>
          <p className="mt-1 text-sm text-surface-muted">
            Techniques and design choices implemented across SkillBridge.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <Card className="border-surface-border bg-surface-card p-5 space-y-2">
            <div className="flex items-center gap-2 font-display text-base font-bold text-surface-heading">
              <Keyboard className="h-5 w-5 text-brand-text" aria-hidden="true" />
              <span>Full Keyboard Navigation</span>
            </div>
            <p className="text-xs text-surface-muted leading-relaxed">
              Every interactive element can be reached using the keyboard alone. Focus rings are prominent,
              high-contrast, and never suppressed.
            </p>
          </Card>

          <Card className="border-surface-border bg-surface-card p-5 space-y-2">
            <div className="flex items-center gap-2 font-display text-base font-bold text-surface-heading">
              <Eye className="h-5 w-5 text-brand-text" aria-hidden="true" />
              <span>High Color Contrast &amp; Non-Color Cues</span>
            </div>
            <p className="text-xs text-surface-muted leading-relaxed">
              We aim for text contrast of at least 4.5:1 against all backgrounds in both light and dark modes
              and test every release with automated audits. Statuses use icons and text labels in addition to color.
            </p>
          </Card>

          <Card className="border-surface-border bg-surface-card p-5 space-y-2">
            <div className="flex items-center gap-2 font-display text-base font-bold text-surface-heading">
              <Monitor className="h-5 w-5 text-brand-text" aria-hidden="true" />
              <span>Reduced Motion Support</span>
            </div>
            <p className="text-xs text-surface-muted leading-relaxed">
              When system reduced-motion is requested, all scroll pins, parallax tweens, and canvas scrubbing
              are disabled, presenting static, unpinned layouts.
            </p>
          </Card>

          <Card className="border-surface-border bg-surface-card p-5 space-y-2">
            <div className="flex items-center gap-2 font-display text-base font-bold text-surface-heading">
              <CheckCircle2 className="h-5 w-5 text-brand-text" aria-hidden="true" />
              <span>Semantic Landmarks &amp; Skip Link</span>
            </div>
            <p className="text-xs text-surface-muted leading-relaxed">
              A skip link is provided at the very top of each page. Semantic landmarks (header, nav, main, footer)
              and sticky navigation with scroll-padding-top keep focused elements unobscured (WCAG 2.2) and
              facilitate rapid screen reader navigation.
            </p>
          </Card>
        </div>
      </section>

      {/* Known Gaps */}
      <section aria-labelledby="gaps-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-amber" aria-hidden="true" />
          <h2 id="gaps-heading" className="font-display text-xl font-bold text-surface-heading">
            Known Gaps &amp; Workarounds
          </h2>
        </div>
        <p className="text-sm text-surface-muted">
          We actively track areas where improvements are ongoing:
        </p>

        <div className="space-y-3">
          <div className="rounded-card border border-surface-border bg-surface-card p-4 shadow-soft">
            <h3 className="font-display text-sm font-bold text-surface-heading">Interactive Canvas Sequences</h3>
            <p className="mt-1 text-xs text-surface-muted leading-relaxed">
              The landing story features procedural canvas graphics. While canvas elements are aria-hidden,
              complete narrative equivalents are provided directly as semantic headings and text in the DOM.
            </p>
          </div>

          <div className="rounded-card border border-surface-border bg-surface-card p-4 shadow-soft">
            <h3 className="font-display text-sm font-bold text-surface-heading">External Deliverable Links</h3>
            <p className="mt-1 text-xs text-surface-muted leading-relaxed">
              Deliverables submitted by students are hosted on third-party platforms (Google Docs, Figma, GitHub).
              We encourage requesters and students to ensure linked documents adhere to accessibility standards.
            </p>
          </div>
        </div>
      </section>

      {/* Feedback & Contact */}
      <section aria-labelledby="contact-heading" className="rounded-card border border-surface-border bg-brand-soft p-6 sm:p-8 space-y-4">
        <h2 id="contact-heading" className="font-display text-xl font-bold text-surface-heading">
          Accessibility Feedback &amp; Assistance
        </h2>
        <p className="text-sm text-surface-text leading-relaxed font-normal">
          If you encounter an accessibility barrier or require an accommodation on SkillBridge, please contact us.
          We welcome your feedback and aim to respond within two business days.
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <a
            href={`mailto:${siteConfig.contact.accessibilityEmail}`}
            className="inline-flex items-center gap-2 rounded-card bg-teal px-4 py-2.5 text-xs font-semibold text-white shadow-soft hover:bg-teal/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>{siteConfig.contact.accessibilityEmail}</span>
          </a>
          <Link to="/contact">
            <Button variant="outline" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Submit Feedback Form
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}

export default AccessibilityPage;
