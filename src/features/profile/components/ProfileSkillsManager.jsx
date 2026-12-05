import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, X, AlertCircle } from 'lucide-react';
import { apiClient } from '../../../lib/api/client.js';
import { queryKeys } from '../../../lib/api/query.js';
import { SkillPicker } from '../../../components/ui/SkillPicker.jsx';
import { Button } from '../../../components/ui/Button.jsx';

const LEVEL_LABELS = {
  1: 'Beginner',
  2: 'Elementary',
  3: 'Intermediate',
  4: 'Advanced',
  5: 'Expert',
};

/**
 * ProfileSkillsManager manages a student's list of skills (max 15, level 1-5, no duplicates).
 * Uses GET /api/skills controlled vocabulary and the SkillPicker primitive.
 *
 * @param {Object} props
 * @param {Array<{ skill: string, level: number }>} props.skills - Current selected skills list.
 * @param {Function} props.onChange - Callback invoked with updated skills array.
 * @param {string} [props.error] - Server or form validation error.
 */
export function ProfileSkillsManager({ skills = [], onChange, error }) {
  const [currentSelection, setCurrentSelection] = useState({ skill: '', level: 3 });
  const [pickerKey, setPickerKey] = useState(0);
  const [localError, setLocalError] = useState('');
  const [isNormalizing, setIsNormalizing] = useState(false);
  const [suggestion, setSuggestion] = useState(null);

  // Fetch approved skills list (real API returns { slug, label, category } objects; mocks return strings)
  const { data: controlledSkills = [], isLoading: isLoadingSkills } = useQuery({
    queryKey: queryKeys.skills.all,
    queryFn: async () => {
      const res = await apiClient.get('/api/skills');
      const items = Array.isArray(res) ? res : (res?.data || []);
      return items
        .map((s) => (typeof s === 'string' ? s : (s?.slug || s?.label || s?.name || '')))
        .filter(Boolean);
    },
    staleTime: 1000 * 60 * 10,
  });

  const isMaxReached = skills.length >= 15;

  const handleAddSkill = async () => {
    setLocalError('');
    setSuggestion(null);
    const candidateSkill = (currentSelection.skill || '').trim();

    if (!candidateSkill) {
      setLocalError('Please choose or enter a skill from the list.');
      return;
    }

    if (isMaxReached) {
      setLocalError('Maximum of 15 skills reached. Remove a skill before adding another.');
      return;
    }

    // Check if skill is in controlled vocabulary
    let matchedControlled = controlledSkills.find(
      (s) => s.toLowerCase() === candidateSkill.toLowerCase()
    );

    if (!matchedControlled) {
      try {
        setIsNormalizing(true);
        const normRes = await apiClient.post('/api/skills/normalize', { skill: candidateSkill });
        const normalized = normRes?.data?.normalized || normRes?.normalized;
        if (normalized) {
          const directMatch = controlledSkills.find(
            (s) => s.toLowerCase() === normalized.toLowerCase()
          );
          if (directMatch) {
            matchedControlled = directMatch;
          } else {
            setSuggestion(normalized);
          }
        }
      } catch {
        // Normalization failed or timed out
      } finally {
        setIsNormalizing(false);
      }
    }

    if (!matchedControlled) {
      setLocalError(`"${candidateSkill}" is not in the approved skills list. Please select an approved skill.`);
      return;
    }

    // Check duplicate
    const isDuplicate = skills.some(
      (s) => s.skill.toLowerCase() === matchedControlled.toLowerCase()
    );

    if (isDuplicate) {
      setLocalError(`You have already added "${matchedControlled}".`);
      return;
    }

    const newSkills = [
      ...skills,
      {
        skill: matchedControlled,
        level: Number(currentSelection.level) || 3,
      },
    ];

    onChange?.(newSkills);
    // Reset picker
    setCurrentSelection({ skill: '', level: 3 });
    setPickerKey((k) => k + 1);
  };

  const handleRemoveSkill = (skillNameToRemove) => {
    setLocalError('');
    const updated = skills.filter(
      (s) => s.skill.toLowerCase() !== skillNameToRemove.toLowerCase()
    );
    onChange?.(updated);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-surface-heading">
            Skills &amp; Proficiency
          </h3>
          <p className="text-xs text-[#4B5563] dark:text-surface-muted">
            Select up to 15 skills from the approved vocabulary with proficiency levels 1 to 5.
          </p>
        </div>
        <span
          className={`text-xs font-bold tabular-nums ${
            isMaxReached ? 'text-amber-800' : 'text-[#0B5C55] dark:text-teal-soft'
          }`}
          aria-live="polite"
        >
          {skills.length}/15 skills added
        </span>
      </div>

      {/* Selected Skills Chips */}
      {skills.length > 0 ? (
        <div
          role="region"
          aria-label="Your Added Skills"
          className="flex flex-wrap items-center gap-2 rounded-md border border-surface-border bg-surface-card p-3.5 shadow-soft"
        >
          {skills.map((item) => (
            <div
              key={item.skill}
              className="flex items-center gap-2 rounded-chip border border-teal/30 bg-brand-soft py-1 pl-3 pr-1.5 text-xs text-surface-heading transition-colors"
            >
              <span className="font-semibold text-surface-heading">{item.skill}</span>
              <span className="rounded-chip border border-surface-border bg-surface-card px-2 py-0.5 text-[11px] font-bold text-[#0B5C55] dark:text-teal-soft tabular-nums shadow-xs">
                Level {item.level} ({LEVEL_LABELS[item.level] || `${item.level} of 5`})
              </span>
              <button
                type="button"
                onClick={() => handleRemoveSkill(item.skill)}
                aria-label={`Remove ${item.skill}`}
                className="ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full text-[#4B5563] dark:text-surface-muted hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-md border border-dashed border-surface-border bg-surface-mutedBg p-4 text-center text-xs text-[#4B5563] dark:text-surface-muted">
          No skills added yet. Choose your skills below to match with campus micro-tasks.
        </div>
      )}

      {/* SkillPicker Form Input & Add Button */}
      {!isMaxReached ? (
        <div className="space-y-3">
          <SkillPicker
            key={pickerKey}
            list={controlledSkills}
            value={currentSelection}
            variant="light"
            onChange={(val) => {
              setCurrentSelection(val);
              setLocalError('');
            }}
            label="Search approved skill"
            disabled={isLoadingSkills}
          />

          <div className="flex flex-col items-end">
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleAddSkill}
              isLoading={isNormalizing}
              disabled={!currentSelection.skill || isMaxReached || isNormalizing}
              className="w-full sm:w-auto"
            >
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Add Skill to Profile
            </Button>
            {!currentSelection.skill && !isMaxReached && (
              <p className="mt-1.5 text-xs text-[#4B5563] dark:text-surface-muted text-right">
                Select or search an approved skill above to add it to your profile.
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-md border border-amber/35 bg-amber/10 p-3 text-xs text-amber-900 font-medium">
          You have reached the maximum limit of 15 skills. Remove an existing skill to add another.
        </div>
      )}

      {/* Normalized Skill Suggestion */}
      {suggestion && (
        <div className="flex items-center justify-between rounded-md border border-teal/30 bg-teal/10 p-2.5 text-xs text-surface-heading">
          <span>
            Did you mean <strong className="text-brand-text font-semibold">{suggestion}</strong>?
          </span>
          <button
            type="button"
            onClick={() => {
              setCurrentSelection((prev) => ({ ...prev, skill: suggestion }));
              setSuggestion(null);
              setLocalError('');
            }}
            className="rounded bg-teal px-2.5 py-1 text-xs font-semibold text-sand hover:bg-teal/90 transition-colors"
          >
            Select {suggestion}
          </button>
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

export default ProfileSkillsManager;
