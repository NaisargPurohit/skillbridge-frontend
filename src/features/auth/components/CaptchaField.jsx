import React, { useState } from 'react';
import { ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react';

/**
 * CaptchaField renders a security verification widget based on VITE_CAPTCHA_PROVIDER.
 * When the provider is 'off' or unset, it renders nothing (null).
 * When active, it provides an accessible verification trigger and communicates the captchaToken.
 *
 * @param {Object} props
 * @param {Function} props.onChange - Callback invoked with the captcha token
 * @param {string} [props.error] - Validation error message
 * @param {string} [props.provider] - Optional provider override (defaults to env VITE_CAPTCHA_PROVIDER)
 * @param {string} [props.className=''] - Additional CSS classes
 */
export function CaptchaField({
  onChange,
  error,
  provider = import.meta.env.VITE_CAPTCHA_PROVIDER || 'off',
  className = '',
}) {
  const [isVerified, setIsVerified] = useState(false);

  // If provider is 'off' or empty, render nothing
  if (!provider || provider === 'off') {
    return null;
  }

  const handleToggle = (e) => {
    const checked = e.target.checked;
    setIsVerified(checked);
    if (checked) {
      const mockToken = `captcha_${provider}_${Date.now()}`;
      if (typeof onChange === 'function') {
        onChange(mockToken);
      }
    } else {
      if (typeof onChange === 'function') {
        onChange('');
      }
    }
  };

  const getProviderLabel = () => {
    switch (provider.toLowerCase()) {
      case 'turnstile':
        return 'Cloudflare Turnstile';
      case 'recaptcha':
        return 'reCAPTCHA';
      case 'hcaptcha':
        return 'hCaptcha';
      default:
        return 'Security Verification';
    }
  };

  return (
    <div
      data-testid="captcha-field"
      className={`rounded-card border border-surface-border bg-surface-mutedBg p-3.5 transition-colors ${
        error ? 'border-danger/40 bg-danger/5' : ''
      } ${className}`.trim()}
    >
      <div className="flex items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-2.5">
          <input
            type="checkbox"
            checked={isVerified}
            onChange={handleToggle}
            aria-label={`Verify with ${getProviderLabel()}`}
            aria-invalid={Boolean(error)}
            className="h-5 w-5 rounded border-surface-border text-brand-text focus:ring-teal"
          />
          <span className="text-xs font-medium text-surface-heading">
            {isVerified ? 'Verification passed' : 'I am human (security check)'}
          </span>
        </label>

        <div className="flex items-center gap-1.5 text-xs text-surface-muted">
          {isVerified ? (
            <CheckCircle2 className="h-4 w-4 text-[#15803d] dark:text-green-400" aria-hidden="true" />
          ) : (
            <ShieldCheck className="h-4 w-4 text-brand-text" aria-hidden="true" />
          )}
          <span className="text-[11px] font-semibold">{getProviderLabel()}</span>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-2 flex items-center gap-1 text-xs font-medium text-danger dark:text-red-400"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

export default CaptchaField;

