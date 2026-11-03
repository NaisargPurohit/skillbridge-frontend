import React from 'react';
import { EyeOff, Share2, ExternalLink, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

/**
 * PrivacyToggles manages student profile visibility and public Impact Passport sharing.
 * Explains visibility effects in plain language and updates server state.
 *
 * @param {Object} props
 * @param {boolean} props.hideFromSearch - Whether profile is hidden from directory search.
 * @param {boolean} props.passportPublic - Whether Impact Passport is publicly accessible.
 * @param {string} [props.passportId] - Passport ID for public link preview.
 * @param {Function} props.onToggleHideSearch - Callback (bool) => Promise<void>.
 * @param {Function} props.onTogglePassportPublic - Callback (bool) => Promise<void>.
 * @param {boolean} [props.isUpdating=false] - Whether a toggle mutation is in-flight.
 */
export function PrivacyToggles({
  hideFromSearch = false,
  passportPublic = true,
  passportId,
  onToggleHideSearch,
  onTogglePassportPublic,
  isUpdating = false,
}) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-display text-base font-bold text-ink dark:text-sand">
          Privacy &amp; Visibility Controls
        </h3>
        <p className="text-xs text-surface-muted dark:text-sand/70">
          Control how your profile and verified work appear across campus. Changes update immediately.
        </p>
      </div>

      <div className="space-y-4 rounded-card border border-teal/15 bg-white p-5 shadow-soft dark:border-teal-soft/20 dark:bg-[#132B29]">
        {/* Toggle 1: Hide my profile from search */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-soft text-teal dark:bg-teal-soft/20 dark:text-teal-soft">
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="toggle-hide-search"
                className="text-sm font-semibold text-ink dark:text-sand"
              >
                Hide my profile from search
              </label>
              <p className="text-xs text-surface-muted dark:text-sand/70">
                When enabled, campus organisations cannot discover your profile by browsing the student directory.
                Your profile remains completely private until you actively submit an application to a task.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center">
            {isUpdating && <Loader2 className="h-4 w-4 animate-spin text-teal" />}
            <button
              id="toggle-hide-search"
              type="button"
              role="switch"
              aria-checked={hideFromSearch}
              aria-label="Hide my profile from search"
              disabled={isUpdating}
              onClick={() => onToggleHideSearch?.(!hideFromSearch)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-micro focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal disabled:cursor-not-allowed disabled:opacity-50 ${
                hideFromSearch ? 'bg-teal' : 'bg-surface-border dark:bg-surface-border/60'
              }`}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-soft ring-0 transition duration-micro ${
                  hideFromSearch ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        <div className="border-t border-teal/10 dark:border-teal-soft/10" />

        {/* Toggle 2: Make my Impact Passport public */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-soft text-teal dark:bg-teal-soft/20 dark:text-teal-soft">
              <Share2 className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="toggle-passport-public"
                className="text-sm font-semibold text-ink dark:text-sand"
              >
                Make my Impact Passport public
              </label>
              <p className="text-xs text-surface-muted dark:text-sand/70">
                Allows anyone with your unique passport link to view your verified task history,
                completed organisation hours, and SDG contributions without requiring a login.
              </p>
              {passportPublic && passportId && (
                <div className="pt-1">
                  <Link
                    to={`/passport/${passportId}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-teal hover:underline dark:text-teal-soft"
                  >
                    <span>View your public passport</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center">
            {isUpdating && <Loader2 className="h-4 w-4 animate-spin text-teal" />}
            <button
              id="toggle-passport-public"
              type="button"
              role="switch"
              aria-checked={passportPublic}
              aria-label="Make my Impact Passport public"
              disabled={isUpdating}
              onClick={() => onTogglePassportPublic?.(!passportPublic)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-micro focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal disabled:cursor-not-allowed disabled:opacity-50 ${
                passportPublic ? 'bg-teal' : 'bg-surface-border dark:bg-surface-border/60'
              }`}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-soft ring-0 transition duration-micro ${
                  passportPublic ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PrivacyToggles;

