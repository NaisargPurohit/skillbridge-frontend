import React, { useState } from 'react';
import { Plus, Trash2, Globe, AlertCircle } from 'lucide-react';
import { Input } from '../../../components/ui/Input.jsx';
import { Button } from '../../../components/ui/Button.jsx';

/**
 * Validates that a string is a valid HTTP or HTTPS URL.
 * @param {string} url
 * @returns {boolean}
 */
export function isValidHttpUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * LinksEditor allows adding and removing up to 5 external links (GitHub, portfolio, LinkedIn).
 *
 * @param {Object} props
 * @param {string[]} props.links - Array of URL strings (max 5).
 * @param {Function} props.onChange - Callback with updated array.
 * @param {string} [props.error]
 */
export function LinksEditor({ links = [], onChange, error }) {
  const [newLink, setNewLink] = useState('');
  const [localError, setLocalError] = useState('');

  const isMaxReached = links.length >= 5;

  const handleAddLink = () => {
    setLocalError('');
    const trimmed = newLink.trim();

    if (!trimmed) {
      setLocalError('Please enter a URL.');
      return;
    }

    if (isMaxReached) {
      setLocalError('Maximum of 5 links reached.');
      return;
    }

    if (!isValidHttpUrl(trimmed)) {
      setLocalError('Links must start with http:// or https:// and be a valid URL.');
      return;
    }

    if (links.includes(trimmed)) {
      setLocalError('This link has already been added.');
      return;
    }

    onChange?.([...links, trimmed]);
    setNewLink('');
  };

  const handleRemoveLink = (index) => {
    setLocalError('');
    const updated = links.filter((_, i) => i !== index);
    onChange?.(updated);
  };

  const handleUpdateLink = (index, value) => {
    setLocalError('');
    const updated = [...links];
    updated[index] = value;
    onChange?.(updated);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-surface-heading">
            External Links &amp; Profiles
          </h3>
          <p className="text-xs text-[#4B5563] dark:text-surface-muted">
            Add up to 5 links (e.g. GitHub, portfolio, LinkedIn) validated with http:// or https://.
          </p>
        </div>
        <span
          className={`text-xs font-bold tabular-nums ${
            isMaxReached ? 'text-amber-800' : 'text-[#0B5C55] dark:text-teal-soft'
          }`}
          aria-live="polite"
        >
          {links.length}/5 links added
        </span>
      </div>

      {/* Existing Links List */}
      {links.length > 0 ? (
        <div className="space-y-2">
          {links.map((link, idx) => {
            const isInvalid = !isValidHttpUrl(link);
            return (
              <div key={idx} className="flex items-center gap-2">
                <div className="flex-1">
                  <Input
                    label={`Link ${idx + 1}`}
                    wrapperClassName="w-full"
                    variant="light"
                    value={link}
                    onChange={(e) => handleUpdateLink(idx, e.target.value)}
                    leftIcon={<Globe className="h-4 w-4 text-[#4B5563] dark:text-surface-muted" />}
                    error={isInvalid ? 'Must be a valid URL starting with http:// or https://' : undefined}
                    placeholder="https://..."
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveLink(idx)}
                  aria-label={`Remove link ${idx + 1}`}
                  className="mt-6 flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-surface-border text-[#4B5563] dark:text-surface-muted hover:border-danger hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-xs text-[#4B5563] dark:text-surface-muted">
          No external links added. Showcase your GitHub, personal portfolio, or LinkedIn profile.
        </p>
      )}

      {/* Add New Link Field */}
      {!isMaxReached && (
        <div className="space-y-1">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <div className="flex-1">
              <Input
                label="Add New Link"
                variant="light"
                value={newLink}
                onChange={(e) => {
                  setNewLink(e.target.value);
                  setLocalError('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddLink();
                  }
                }}
                placeholder="https://github.com/your-username"
                leftIcon={<Globe className="h-4 w-4 text-[#4B5563] dark:text-surface-muted" />}
              />
            </div>
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={handleAddLink}
              disabled={!newLink.trim() || isMaxReached}
              className="sm:mb-[2px]"
            >
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Add Link
            </Button>
          </div>
          {!newLink.trim() && !isMaxReached && (
            <p className="text-xs text-[#4B5563] dark:text-surface-muted">
              Enter a URL starting with http:// or https:// to add a link.
            </p>
          )}
        </div>
      )}

      {/* Errors */}
      {(localError || error) && (
        <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-danger dark:text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{localError || error}</span>
        </p>
      )}
    </div>
  );
}

export default LinksEditor;
