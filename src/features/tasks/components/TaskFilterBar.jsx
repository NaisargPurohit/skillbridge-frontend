import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X, SlidersHorizontal, Leaf, HeartHandshake, DollarSign, RotateCcw } from 'lucide-react';
import { Input } from '../../../components/ui/Input.jsx';
import { Select } from '../../../components/ui/Select.jsx';

const SKILL_OPTIONS = [
  { label: 'All Skills', value: '' },
  { label: 'Excel & Spreadsheets', value: 'excel' },
  { label: 'Figma & UI Design', value: 'figma' },
  { label: 'Graphic Design', value: 'graphic design' },
  { label: 'Data Visualization', value: 'data visualization' },
  { label: 'Data Entry', value: 'data entry' },
  { label: 'Writing & Editing', value: 'writing' },
  { label: 'Transcription', value: 'transcription' },
  { label: 'Research', value: 'research' },
];

const SDG_OPTIONS = [
  { label: 'All SDGs', value: '' },
  { label: 'SDG 1: No Poverty', value: '1' },
  { label: 'SDG 2: Zero Hunger', value: '2' },
  { label: 'SDG 3: Good Health & Well-being', value: '3' },
  { label: 'SDG 4: Quality Education', value: '4' },
  { label: 'SDG 5: Gender Equality', value: '5' },
  { label: 'SDG 6: Clean Water & Sanitation', value: '6' },
  { label: 'SDG 7: Affordable & Clean Energy', value: '7' },
  { label: 'SDG 8: Decent Work & Economic Growth', value: '8' },
  { label: 'SDG 9: Industry, Innovation & Infrastructure', value: '9' },
  { label: 'SDG 10: Reduced Inequalities', value: '10' },
  { label: 'SDG 11: Sustainable Cities & Communities', value: '11' },
  { label: 'SDG 12: Responsible Consumption & Production', value: '12' },
  { label: 'SDG 13: Climate Action', value: '13' },
  { label: 'SDG 14: Life Below Water', value: '14' },
  { label: 'SDG 15: Life on Land', value: '15' },
  { label: 'SDG 16: Peace, Justice & Strong Institutions', value: '16' },
  { label: 'SDG 17: Partnerships for the Goals', value: '17' },
];

const SORT_OPTIONS = [
  { label: 'Most Recent', value: 'newest' },
  { label: 'Highest Match', value: 'relevance' },
  { label: 'Due Soonest', value: 'due' },
  { label: 'Least Effort', value: 'effort' },
];

/**
 * TaskFilterBar Component
 *
 * Keeps all discovery filters and search parameters strictly synced in the URL:
 * (q, skill, effortMin, effortMax, dueBefore, comp, green, sdg, sort, page, limit)
 */
export function TaskFilterBar() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isExpanded, setIsExpanded] = useState(false);

  // Read URL query params
  const qParam = searchParams.get('q') || '';
  const skillParam = searchParams.get('skill') || '';
  const effortMinParam = searchParams.get('effortMin') || '';
  const effortMaxParam = searchParams.get('effortMax') || '';
  const dueBeforeParam = searchParams.get('dueBefore') || '';
  const compParam = searchParams.get('comp') || '';
  const greenParam = searchParams.get('green') || '';
  const sdgParam = searchParams.get('sdg') || '';
  const sortParam = searchParams.get('sort') || 'newest';

  // Local state for debounced search
  const [searchTerm, setSearchTerm] = useState(qParam);

  // Sync internal search term when URL changes externally
  useEffect(() => {
    setSearchTerm(qParam);
  }, [qParam]);

  /**
   * Update a single parameter in the URL and reset page to 1
   */
  const updateFilter = useCallback(
    (key, value) => {
      const next = new URLSearchParams(searchParams);
      if (value && value !== 'all') {
        next.set(key, value);
      } else {
        next.delete(key);
      }
      // Always reset page to 1 on filter change
      next.set('page', '1');
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  // Debounce search update to URL (300ms)
  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchTerm !== qParam) {
        updateFilter('q', searchTerm.trim());
      }
    }, 300);

    return () => clearTimeout(handler);
  }, [searchTerm, qParam, updateFilter]);

  /**
   * Reset all filters to default
   */
  const handleResetFilters = () => {
    const next = new URLSearchParams();
    if (searchParams.get('limit')) {
      next.set('limit', searchParams.get('limit'));
    }
    setSearchTerm('');
    setSearchParams(next, { replace: true });
  };

  const hasActiveFilters = Boolean(
    qParam || skillParam || effortMinParam || effortMaxParam || dueBeforeParam || compParam || greenParam || sdgParam
  );

  return (
    <div className="rounded-card border border-surface-border bg-surface-card p-4 sm:p-5 shadow-soft space-y-4">
      {/* Primary search & quick chip bar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Search Box */}
        <div className="relative flex-1 min-w-[260px]">
          <Input
            variant="light"
            id="task-search-input"
            label="Search tasks"
            placeholder="Search by title, description or keyword..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            leftIcon={<Search className="h-4 w-4 text-[#4B5563] dark:text-surface-muted" />}
            rightIcon={
              searchTerm ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    updateFilter('q', '');
                  }}
                  className="rounded p-1 text-[#4B5563] dark:text-surface-muted hover:text-ink dark:hover:text-surface-heading focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
                  aria-label="Clear search query"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null
            }
          />
        </div>

        {/* Sort Select */}
        <div className="w-full sm:w-48">
          <Select
            variant="light"
            id="task-sort-select"
            label="Sort by"
            value={sortParam}
            onChange={(e) => updateFilter('sort', e.target.value)}
            options={SORT_OPTIONS}
          />
        </div>
      </div>

      {/* Filter Chips Bar (Compensation, Green, Toggle More) */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-surface-border">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* Compensation Chips */}
          <span className="text-xs font-bold uppercase tracking-wider text-[#4B5563] dark:text-surface-muted mr-1 hidden sm:inline-block">
            Type:
          </span>

          <button
            type="button"
            data-testid="filter-comp-all"
            onClick={() => updateFilter('comp', '')}
            aria-pressed={!compParam}
            className={`rounded-chip px-3 py-1 text-xs font-semibold transition-all ${
              !compParam
                ? 'bg-teal text-white shadow-soft'
                : 'bg-surface-page text-[#4B5563] dark:text-surface-muted hover:bg-teal-soft/40 dark:hover:bg-teal/20 hover:text-ink dark:hover:text-surface-heading border border-surface-border'
            }`}
          >
            All
          </button>

          <button
            type="button"
            data-testid="filter-comp-volunteer"
            onClick={() => updateFilter('comp', compParam === 'volunteer' ? '' : 'volunteer')}
            aria-pressed={compParam === 'volunteer'}
            className={`inline-flex items-center gap-1 rounded-chip px-3 py-1 text-xs font-semibold transition-all ${
              compParam === 'volunteer'
                ? 'bg-teal text-white shadow-soft'
                : 'bg-surface-page text-[#4B5563] dark:text-surface-muted hover:bg-teal-soft/40 dark:hover:bg-teal/20 hover:text-ink dark:hover:text-surface-heading border border-surface-border'
            }`}
          >
            <HeartHandshake className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Volunteer</span>
          </button>

          <button
            type="button"
            data-testid="filter-comp-paid"
            onClick={() => updateFilter('comp', compParam === 'paid' ? '' : 'paid')}
            aria-pressed={compParam === 'paid'}
            className={`inline-flex items-center gap-1 rounded-chip px-3 py-1 text-xs font-semibold transition-all ${
              compParam === 'paid'
                ? 'bg-[#B45309] text-white shadow-soft'
                : 'bg-surface-page text-[#4B5563] dark:text-surface-muted hover:bg-amber/15 hover:text-[#92400E] dark:hover:text-[#FCD34D] border border-surface-border'
            }`}
          >
            <DollarSign className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Paid</span>
          </button>

          <div className="h-4 w-px bg-teal/20 mx-1 hidden sm:block" aria-hidden="true" />

          {/* Green Task Chip Toggle */}
          <button
            type="button"
            data-testid="filter-green-toggle"
            onClick={() => updateFilter('green', greenParam === 'true' ? '' : 'true')}
            aria-pressed={greenParam === 'true'}
            className={`inline-flex items-center gap-1.5 rounded-chip px-3 py-1 text-xs font-semibold transition-all ${
              greenParam === 'true'
                ? 'bg-leaf text-white shadow-soft'
                : 'bg-surface-page text-[#4B5563] dark:text-surface-muted hover:bg-leaf/15 hover:text-[#15803d] dark:text-green-400 border border-surface-border'
            }`}
          >
            <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Green Tasks</span>
          </button>
        </div>

        {/* Expandable filter toggle & Reset */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="toggle-more-filters"
            onClick={() => setIsExpanded(!isExpanded)}
            aria-expanded={isExpanded}
            className={`inline-flex items-center gap-1.5 rounded-card px-3 py-1.5 text-xs font-bold transition-colors border ${
              isExpanded
                ? 'border-teal bg-brand-soft text-brand-text'
                : 'border-surface-border bg-surface-page text-[#4B5563] dark:text-surface-muted hover:text-ink dark:hover:text-surface-heading hover:bg-teal-soft/20 dark:hover:bg-teal/15'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isExpanded ? 'Fewer filters' : 'More filters'}</span>
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              data-testid="clear-all-filters-btn"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 rounded-card px-2.5 py-1.5 text-xs font-semibold text-danger dark:text-red-400 hover:bg-danger/10 transition-colors"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Expanded filters tray: Skill, Effort Range, Due Date, SDG */}
      {isExpanded && (
        <div
          data-testid="expanded-filter-tray"
          className="grid gap-3 pt-3 border-t border-surface-border sm:grid-cols-2 lg:grid-cols-4"
        >
          {/* Skill selector */}
          <Select
            variant="light"
            id="filter-skill-select"
            label="Skill"
            value={skillParam}
            onChange={(e) => updateFilter('skill', e.target.value)}
            options={SKILL_OPTIONS}
          />

          {/* SDG Selector */}
          <Select
            variant="light"
            id="filter-sdg-select"
            label="Sustainable Goal (SDG)"
            value={sdgParam}
            onChange={(e) => updateFilter('sdg', e.target.value)}
            options={SDG_OPTIONS}
          />

          {/* Effort Range (Min & Max) */}
          <div className="flex items-center gap-2">
            <div className="flex-1">
              <Input
                variant="light"
                id="filter-effort-min"
                label="Min hours"
                type="number"
                min="1"
                max="40"
                placeholder="1"
                value={effortMinParam}
                onChange={(e) => updateFilter('effortMin', e.target.value)}
              />
            </div>
            <div className="flex-1">
              <Input
                variant="light"
                id="filter-effort-max"
                label="Max hours"
                type="number"
                min="1"
                max="40"
                placeholder="10"
                value={effortMaxParam}
                onChange={(e) => updateFilter('effortMax', e.target.value)}
              />
            </div>
          </div>

          {/* Due Before date picker */}
          <Input
            variant="light"
            id="filter-due-before"
            label="Due on or before"
            type="date"
            value={dueBeforeParam}
            onChange={(e) => updateFilter('dueBefore', e.target.value)}
          />
        </div>
      )}
    </div>
  );
}

export default TaskFilterBar;
