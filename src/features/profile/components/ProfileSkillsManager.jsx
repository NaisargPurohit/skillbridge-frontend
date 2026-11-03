import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, X, AlertCircle } from 'lucide-react';
import { apiClient } from '../../../lib/api/client.js';
import { queryKeys } from '../../../lib/api/query.js';
import { SkillPicker } from '../../../components/ui/SkillPicker.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Badge } from '../../../components/ui/Badge.jsx';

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

  // Fetch approved skills list
  const { data: controlledSkills = [], isLoading: isLoadingSkills } = useQuery({
    queryKey: queryKeys.skills.all,
    queryFn: async () => { const res = await apiClient.get('/api/skills'); return Array.isArray(res) ? res : (res?.data || []); },
    staleTime: 1000 * 60 * 10,
  });

  const isMaxReached = skills.length >= 15;

  const handleAddSkill = () => {
    setLocalError('');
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
    const matchedControlled = controlledSkills.find(
      (s) => s.toLowerCase() === candidateSkill.toLowerCase()
    );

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
          <h3 className="text-sm font-semibold text-ink dark:text-sand">
            Skills &amp; Proficiency
          </h3>
          <p className="text-xs text-surface-muted dark:text-sand/70">
            Select up to 15 skills from the approved vocabulary with proficiency levels 1 to 5.
          </p>
        </div>
        <span
          className={`text-xs font-bold tabular-nums ${
            isMaxReached ? 'text-amber' : 'text-teal dark:text-teal-soft'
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
          className="flex flex-wrap items-center gap-2 rounded-md border border-teal/15 bg-white p-3.5 shadow-soft dark:border-teal-soft/20 dark:bg-[#132B29]"
        >
          {skills.map((item) => (
            <div
              key={item.skill}
              className="flex items-center gap-1.5 rounded-chip border border-teal/30 bg-teal-soft/50 py-1 pl-3 pr-1.5 text-xs text-ink transition-colors dark:border-teal-soft/30 dark:bg-teal-soft/10 dark:text-sand"
            >
              <span className="font-semibold">{item.skill}</span>
              <Badge variant="teal" size="sm" className="tabular-nums text-[10px]">
                Level {item.level} ({LEVEL_LABELS[item.level] || 'Proficient'})
              </Badge>
              <button
                type="button"
                onClick={() => handleRemoveSkill(item.skill)}
                aria-label={`Remove ${item.skill} skill`}
                className="ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full text-surface-muted hover:bg-teal/20 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal dark:text-sand/70 dark:hover:text-sand"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-md border border-dashed border-surface-border bg-white/50 p-4 text-center text-xs text-surface-muted dark:border-teal-soft/20 dark:bg-transparent dark:text-sand/70">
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
            onChange={(val) => {
              setCurrentSelection(val);
              setLocalError('');
            }}
            label="Search approved skill"
            disabled={isLoadingSkills}
          />

          <div className="flex justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAddSkill}
              disabled={!currentSelection.skill || isMaxReached}
              className="w-full sm:w-auto"
            >
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Add Skill to Profile
            </Button>
          </div>
        </div>
      ) : (
        <div className="rounded-md border border-amber/30 bg-amber/10 p-3 text-xs text-[#B45309] dark:text-amber">
          You have reached the maximum limit of 15 skills. Remove an existing skill to add another.
        </div>
      )}

      {/* Errors */}
      {(localError || error) && (
        <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-danger">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{localError || error}</span>
        </p>
      )}
    </div>
  );
}

export default ProfileSkillsManager;

