import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, X } from 'lucide-react';
import { Button } from './Button.jsx';

/**
 * CookieNotice displays privacy-first information regarding cookies.
 * SkillBridge strictly uses a single httpOnly authentication cookie with
 * zero third-party tracking, analytics, or advertising cookies.
 */
export function CookieNotice() {
  const [dismissed, setDismissed] = useState(() => {
    if (typeof window !== 'undefined' && window.__SB_TEST__) {
      return true;
    }
    if (typeof document !== 'undefined') {
      return document.cookie.includes('sb_cookie_consent=dismissed');
    }
    return false;
  });

  const handleDismiss = () => {
    if (typeof document !== 'undefined') {
      document.cookie = 'sb_cookie_consent=dismissed; path=/; max-age=31536000; SameSite=Lax';
    }
    setDismissed(true);
  };

  if (dismissed) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-xl sm:bottom-6 sm:left-6 sm:right-auto sm:max-w-md">
      <aside
        role="region"
        aria-label="Cookie and privacy notice"
        className="pointer-events-auto rounded-card border border-teal/20 bg-ink p-4 text-sand shadow-soft-lg"
      >
        <div className="flex items-start gap-3">
          <div className="mt-0.5 rounded-chip bg-teal/20 p-1.5 text-teal-soft">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="flex-1 text-xs leading-relaxed text-sand/90">
            <p className="font-semibold text-sand">Privacy-First Architecture</p>
            <p className="mt-1">
              SkillBridge sets one essential httpOnly token session cookie for authentication and one preference cookie (sb_cookie_consent) that remembers you dismissed this notice. We use zero tracking or advertising cookies.
            </p>
            <div className="mt-2.5 flex items-center gap-3">
              <Button
                variant="primary"
                size="sm"
                onClick={handleDismiss}
                className="py-1 px-3 text-xs"
              >
                Got it
              </Button>
              <Link
                to="/privacy"
                className="text-xs text-teal-soft underline underline-offset-2 hover:text-sand"
              >
                Privacy policy
              </Link>
            </div>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            className="text-sand/60 hover:text-sand focus:outline-none focus:ring-2 focus:ring-teal-soft"
            aria-label="Dismiss cookie notice"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </aside>
    </div>
  );
}

export default CookieNotice;
