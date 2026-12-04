import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useAuth } from '../useAuth.js';
import { useTheme } from '../../../lib/theme/ThemeContext.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Input } from '../../../components/ui/Input.jsx';
import { AlertCircle } from 'lucide-react';

const GSI_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

let gsiScriptPromise = null;

function loadGsiScript() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve(false);
  }
  if (window.google?.accounts?.id) {
    return Promise.resolve(true);
  }
  if (gsiScriptPromise) {
    return gsiScriptPromise;
  }
  gsiScriptPromise = new Promise((resolve) => {
    const existing = document.querySelector(`script[src="${GSI_SCRIPT_SRC}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.google?.accounts?.id)));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = GSI_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(Boolean(window.google?.accounts?.id));
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
  return gsiScriptPromise;
}

/**
 * GoogleSignInButton renders Google Identity Services "Continue with Google"
 * only when VITE_GOOGLE_CLIENT_ID is configured. Handles NEEDS_PROFILE inline.
 */
export function GoogleSignInButton({
  mode = 'login', // 'login' | 'register'
  clientId,
  defaultRole = 'student',
  onSuccess,
  className = '',
}) {
  const { googleAuth } = useAuth();
  const themeCtx = useTheme();
  const isDark = Boolean(themeCtx?.isDark);

  const resolvedClientId =
    clientId !== undefined
      ? clientId
      : import.meta.env?.VITE_GOOGLE_CLIENT_ID ||
        (typeof window !== 'undefined' ? window.__SB_GOOGLE_CLIENT_ID__ : '');

  const buttonContainerRef = useRef(null);
  const [gsiReady, setGsiReady] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // NEEDS_PROFILE state
  const [pendingCredential, setPendingCredential] = useState(null);
  const [profileRole, setProfileRole] = useState(
    defaultRole === 'requester' ? 'requester' : 'student'
  );
  const [college, setCollege] = useState('');

  const handleCredential = useCallback(
    async (credential) => {
      if (!credential) {
        setErrorMsg('Google sign-in was cancelled or did not return a credential.');
        return;
      }
      setErrorMsg('');
      setIsSubmitting(true);
      try {
        const res = await googleAuth({ credential });
        onSuccess?.(res);
      } catch (err) {
        if (err?.code === 'NEEDS_PROFILE') {
          setPendingCredential(credential);
        } else {
          setErrorMsg(
            err?.message || 'Unable to sign in with Google right now. Please try again.'
          );
        }
      } finally {
        setIsSubmitting(false);
      }
    },
    [googleAuth, onSuccess]
  );

  useEffect(() => {
    if (!resolvedClientId || pendingCredential) return undefined;
    let cancelled = false;

    loadGsiScript().then((loaded) => {
      if (cancelled || !loaded || !window.google?.accounts?.id || !buttonContainerRef.current) {
        return;
      }
      try {
        window.google.accounts.id.initialize({
          client_id: resolvedClientId,
          callback: (response) => {
            handleCredential(response?.credential);
          },
        });
        buttonContainerRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(buttonContainerRef.current, {
          type: 'standard',
          theme: isDark ? 'filled_black' : 'outline',
          size: 'large',
          text: mode === 'register' ? 'signup_with' : 'continue_with',
          shape: 'pill',
          width: 340,
        });
        setGsiReady(true);
      } catch {
        setGsiReady(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [resolvedClientId, isDark, mode, pendingCredential, handleCredential]);

  if (!resolvedClientId) {
    return null;
  }

  const handleFinishProfile = async (e) => {
    e.preventDefault();
    if (!college.trim()) {
      setErrorMsg('Please enter your college or institution.');
      return;
    }
    setErrorMsg('');
    setIsSubmitting(true);
    try {
      const res = await googleAuth({
        credential: pendingCredential,
        role: profileRole,
        college: college.trim(),
      });
      setPendingCredential(null);
      onSuccess?.(res);
    } catch (err) {
      setErrorMsg(err?.message || 'Could not complete your profile. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`space-y-3 ${className}`.trim()} data-testid="google-auth-section">
      <div className="relative flex items-center py-1">
        <span className="h-px flex-1 bg-surface-border" />
        <span className="px-3 text-xs font-medium uppercase tracking-wider text-surface-muted">
          or
        </span>
        <span className="h-px flex-1 bg-surface-border" />
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-card border border-danger/30 bg-danger/10 p-3 text-xs font-medium text-danger dark:text-red-400"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {pendingCredential ? (
        <form
          onSubmit={handleFinishProfile}
          data-testid="google-finish-profile-form"
          className="space-y-3 rounded-card border border-teal/30 bg-surface-mutedBg/50 p-4"
        >
          <div>
            <h2 className="font-display text-sm font-bold text-surface-heading">
              Finish your profile
            </h2>
            <p className="mt-0.5 text-xs text-surface-muted">
              Choose your campus role and institution to complete Google sign-in.
            </p>
          </div>

          <fieldset className="space-y-1.5">
            <legend className="text-xs font-semibold text-surface-heading">Role</legend>
            <div className="grid grid-cols-2 gap-2">
              <label
                className={`flex cursor-pointer items-center justify-center rounded-card border p-2 text-xs font-semibold ${
                  profileRole === 'student'
                    ? 'border-teal bg-brand-soft text-brand-text'
                    : 'border-surface-border bg-surface-card text-surface-heading'
                }`}
              >
                <input
                  type="radio"
                  name="google-role"
                  value="student"
                  checked={profileRole === 'student'}
                  onChange={() => setProfileRole('student')}
                  className="sr-only"
                />
                Student
              </label>
              <label
                className={`flex cursor-pointer items-center justify-center rounded-card border p-2 text-xs font-semibold ${
                  profileRole === 'requester'
                    ? 'border-teal bg-brand-soft text-brand-text'
                    : 'border-surface-border bg-surface-card text-surface-heading'
                }`}
              >
                <input
                  type="radio"
                  name="google-role"
                  value="requester"
                  checked={profileRole === 'requester'}
                  onChange={() => setProfileRole('requester')}
                  className="sr-only"
                />
                Requester
              </label>
            </div>
          </fieldset>

          <Input
            label="College or Institution"
            id="google-college"
            type="text"
            required
            placeholder="e.g. BMS College of Engineering"
            value={college}
            onChange={(e) => setCollege(e.target.value)}
          />

          <div className="flex gap-2">
            <Button
              type="submit"
              variant="primary"
              size="sm"
              className="flex-1"
              isLoading={isSubmitting}
              disabled={isSubmitting}
              data-testid="google-finish-submit"
            >
              Complete Sign In
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setPendingCredential(null);
                setErrorMsg('');
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex flex-col items-center">
          <div
            ref={buttonContainerRef}
            data-testid="google-gsi-container"
            className="flex min-h-[44px] w-full justify-center"
          />
          {!gsiReady && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                if (window.google?.accounts?.id?.prompt) {
                  window.google.accounts.id.prompt();
                } else {
                  setErrorMsg('Google Sign-In is loading or unavailable right now.');
                }
              }}
              data-testid="google-fallback-btn"
              className="mt-1 flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-surface-border bg-surface-card px-4 text-sm font-medium text-surface-heading shadow-soft transition-colors hover:bg-surface-mutedBg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
            >
              <span>Continue with Google</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default GoogleSignInButton;
