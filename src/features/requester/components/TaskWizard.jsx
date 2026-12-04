import React, { useState, useRef, useEffect, useId } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { requesterApi } from '../api/requesterApi.js';
import { ScopeCardPreview } from '../../tasks/components/ScopeCardPreview.jsx';
import { Card } from '../../../components/ui/Card.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Input } from '../../../components/ui/Input.jsx';
import { Textarea } from '../../../components/ui/Textarea.jsx';
import { Select } from '../../../components/ui/Select.jsx';
import { Badge } from '../../../components/ui/Badge.jsx';
import { Dialog } from '../../../components/ui/Dialog.jsx';
import {
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Save,
  ArrowRight,
  ArrowLeft,
  Send,
  Leaf,
  Clock,
} from 'lucide-react';

const CONTROLLED_SKILLS = [
  'Excel',
  'Figma',
  'Graphic Design',
  'Data Visualization',
  'Data Entry',
  'Writing',
  'Editing',
  'Transcription',
  'Research',
  'Python',
  'Public Speaking',
  'Social Media',
  'Translation',
  'Photography',
  'Project Management',
  'UX Design',
  'Content Strategy',
  'Illustration',
  'JavaScript',
  'Video Editing',
  'Community Outreach',
  'Event Planning',
  'Copywriting',
  'Market Research',
  'Audio Production',
];

const SDG_OPTIONS = [
  { value: '3', label: 'SDG 3: Good Health & Well-being' },
  { value: '4', label: 'SDG 4: Quality Education' },
  { value: '7', label: 'SDG 7: Affordable & Clean Energy' },
  { value: '10', label: 'SDG 10: Reduced Inequalities' },
  { value: '11', label: 'SDG 11: Sustainable Cities & Communities' },
  { value: '12', label: 'SDG 12: Responsible Consumption' },
  { value: '13', label: 'SDG 13: Climate Action' },
  { value: '15', label: 'SDG 15: Life on Land' },
];

const WIZARD_STEPS = [
  { id: 1, title: 'Basics & Theme', description: 'Title, category, SDG alignment' },
  { id: 2, title: 'Deliverable & Criteria', description: 'Specification & checklist' },
  { id: 3, title: 'Skills & Experience', description: 'Required skills with levels' },
  { id: 4, title: 'Effort & Timeline', description: 'Hours & completion date' },
  { id: 5, title: 'Compensation & Limits', description: 'Rewards, stipends, revisions' },
];

/**
 * TaskWizard component: multi-step Scope Clarity Card creator.
 * Validates step by step, updates live ScopeCardPreview, supports AI draft extraction,
 * draft saving via API, and field-level server validation errors.
 */
export function TaskWizard({ initialTask = null }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const screenReaderLiveId = useId();

  const [currentStep, setCurrentStep] = useState(1);
  const [stepAnnounce, setStepAnnounce] = useState('');
  const stepHeadingRef = useRef(null);

  // Form State
  const [formData, setFormData] = useState({
    title: initialTask?.title || '',
    category: initialTask?.category || 'Campus Initiative',
    sdgNumber: initialTask?.sdg?.number ? String(initialTask.sdg.number) : '12',
    isGreen: initialTask?.isGreen !== undefined ? initialTask.isGreen : true,
    deliverable: initialTask?.deliverable || '',
    criteria: initialTask?.criteria && initialTask.criteria.length > 0
      ? initialTask.criteria
      : [{ id: 'crit-1', text: '' }],
    skills: initialTask?.skills && initialTask.skills.length > 0
      ? initialTask.skills
      : [{ name: 'Excel', level: 'Level 2', weight: 'primary' }],
    effortHours: initialTask?.effort ? parseInt(initialTask.effort, 10) || 4 : 4,
    dueDate: initialTask?.dueDate || '',
    compensationType: initialTask?.compensation === 'Paid' ? 'Paid' : 'Volunteer',
    paidAmount: initialTask?.paidAmount || 60,
    rewardCoins: initialTask?.rewardCoins || 25,
    revisionLimit: initialTask?.revisionLimit ? Number(initialTask.revisionLimit) : 2,
    teamSize: initialTask?.teamSize ? Number(initialTask.teamSize) : 1,
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [needsInputFields, setNeedsInputFields] = useState([]);
  const [draftSavedMessage, setDraftSavedMessage] = useState('');

  // AI Assistant Dialog State
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiGeneratedCard, setAiGeneratedCard] = useState(null);
  const [aiErrorMessage, setAiErrorMessage] = useState('');

  // Move focus to step heading whenever currentStep changes
  useEffect(() => {
    if (stepHeadingRef.current) {
      stepHeadingRef.current.focus();
    }
    const current = WIZARD_STEPS.find((s) => s.id === currentStep);
    if (current) {
      setStepAnnounce(`Step ${current.id} of 5: ${current.title}. ${current.description}`);
    }
  }, [currentStep]);

  // Mutations
  const draftMutation = useMutation({
    mutationFn: (task) => requesterApi.saveDraft(task),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['requester-dashboard'] });
      setDraftSavedMessage('Draft saved to server successfully.');
      setTimeout(() => setDraftSavedMessage(''), 4000);
    },
    onError: (err) => {
      setFieldErrors({ general: err.message || 'Failed to save draft.' });
    },
  });

  const publishMutation = useMutation({
    mutationFn: (task) => requesterApi.publishTask(task),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['requester-dashboard'] });
      navigate('/requester');
    },
    onError: (err) => {
      if (err.details && typeof err.details === 'object') {
        setFieldErrors(err.details);
      } else {
        setFieldErrors({ general: err.message || 'Failed to publish task.' });
      }
    },
  });

  const aiMutation = useMutation({
    mutationFn: (prompt) => requesterApi.generateAiScopeCard(prompt),
    onSuccess: (res) => {
      setAiGeneratedCard(res);
      setAiErrorMessage('');
    },
    onError: (err) => {
      setAiErrorMessage(err.message || 'Failed to generate AI Scope Card.');
    },
  });

  // Checklist validation logic
  const hasValidTitle = formData.title.trim().length >= 5;
  const hasValidDeliverable = formData.deliverable.trim().length >= 10;
  const validCriteriaCount = formData.criteria.filter((c) => c && c.text.trim().length > 0).length;
  const hasValidCriteria = validCriteriaCount >= 1;
  const hasValidSkills = formData.skills.length >= 1;
  const hasValidEffort = formData.effortHours >= 1;
  const hasValidDueDate = Boolean(formData.dueDate);

  const isFormCompletelyValid =
    hasValidTitle &&
    hasValidDeliverable &&
    hasValidCriteria &&
    hasValidSkills &&
    hasValidEffort &&
    hasValidDueDate;

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: null }));
    }
    // Remove from needsInput if modified
    if (needsInputFields.includes(field)) {
      setNeedsInputFields((prev) => prev.filter((f) => f !== field));
    }
  };

  // Criteria Handlers
  const handleAddCriterion = () => {
    if (formData.criteria.length < 5) {
      setFormData((prev) => ({
        ...prev,
        criteria: [...prev.criteria, { id: `crit-${Date.now()}`, text: '' }],
      }));
    }
  };

  const handleUpdateCriterion = (idx, text) => {
    setFormData((prev) => {
      const next = [...prev.criteria];
      next[idx] = { ...next[idx], text };
      return { ...prev, criteria: next };
    });
    if (needsInputFields.includes('criteria')) {
      setNeedsInputFields((prev) => prev.filter((f) => f !== 'criteria'));
    }
  };

  const handleRemoveCriterion = (idx) => {
    if (formData.criteria.length > 1) {
      setFormData((prev) => ({
        ...prev,
        criteria: prev.criteria.filter((_, i) => i !== idx),
      }));
    }
  };

  // Skill Handlers
  const handleAddSkill = () => {
    if (formData.skills.length < 4) {
      const unusedSkill =
        CONTROLLED_SKILLS.find((s) => !formData.skills.some((assigned) => assigned.name === s)) ||
        'Research';
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, { name: unusedSkill, level: 'Level 2', weight: 'secondary' }],
      }));
    }
  };

  const handleUpdateSkill = (idx, field, value) => {
    setFormData((prev) => {
      const next = [...prev.skills];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, skills: next };
    });
  };

  const handleRemoveSkill = (idx) => {
    if (formData.skills.length > 1) {
      setFormData((prev) => ({
        ...prev,
        skills: prev.skills.filter((_, i) => i !== idx),
      }));
    }
  };

  const handleSliderKeyDown = (e) => {
    const currentVal = Number(formData.effortHours) || 4;
    const min = 1;
    const max = 20;
    let nextValue = currentVal;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      nextValue = Math.min(max, currentVal + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      nextValue = Math.max(min, currentVal - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      nextValue = min;
    } else if (e.key === 'End') {
      e.preventDefault();
      nextValue = max;
    } else {
      return;
    }
    handleFieldChange('effortHours', nextValue);
  };

  // Build task payload for ScopeCardPreview and API
  const selectedSdg = SDG_OPTIONS.find((s) => s.value === formData.sdgNumber);
  const previewTask = {
    title: formData.title || 'Untitled Task Scope Card',
    category: formData.category,
    sdg: {
      number: parseInt(formData.sdgNumber, 10) || 12,
      name: selectedSdg ? selectedSdg.label.split(': ')[1] : 'Responsible Consumption',
      label: selectedSdg ? selectedSdg.label : 'SDG 12: Responsible Consumption',
    },
    deliverable: formData.deliverable || 'Deliverable details will appear here.',
    criteria: formData.criteria.filter((c) => c && c.text.trim().length > 0).length > 0
      ? formData.criteria.filter((c) => c && c.text.trim().length > 0)
      : [{ id: 'sample', text: 'Specific verifiable deliverable criteria' }],
    skills: formData.skills,
    effort: `${formData.effortHours} hours`,
    effortHours: Number(formData.effortHours) || 4,
    paidAmount: formData.paidAmount,
    dueDate: formData.dueDate || 'TBD',
    compensation:
      formData.compensationType === 'Paid'
        ? `$${formData.paidAmount} (paid by the college outside the app)`
        : 'Volunteer',
    revisionLimit: String(formData.revisionLimit),
    teamSize: Number(formData.teamSize) || 1,
    isGreen: formData.isGreen,
    rewardCoins: formData.rewardCoins,
  };

  const handleSaveDraft = () => {
    draftMutation.mutate(previewTask);
  };

  const handlePublish = () => {
    publishMutation.mutate(previewTask);
  };

  const handleApplyAiDraft = () => {
    if (!aiGeneratedCard) return;

    setFormData({
      title: aiGeneratedCard.title || '',
      category: aiGeneratedCard.category || 'Research Initiative',
      sdgNumber: aiGeneratedCard.sdg?.number ? String(aiGeneratedCard.sdg.number) : '15',
      isGreen: Boolean(aiGeneratedCard.isGreen),
      deliverable: aiGeneratedCard.deliverable || '',
      criteria: aiGeneratedCard.criteria?.length > 0 ? aiGeneratedCard.criteria : [{ id: 'crit-1', text: '' }],
      skills: aiGeneratedCard.skills?.length > 0 ? aiGeneratedCard.skills : [{ name: 'Research', level: 'Level 2', weight: 'primary' }],
      effortHours: parseInt(aiGeneratedCard.effort, 10) || 5,
      dueDate: aiGeneratedCard.dueDate || '',
      compensationType: aiGeneratedCard.compensation === 'Paid' ? 'Paid' : 'Volunteer',
      paidAmount: 60,
      rewardCoins: aiGeneratedCard.rewardCoins || 25,
      revisionLimit: Number(aiGeneratedCard.revisionLimit) || 2,
    });

    setNeedsInputFields(aiGeneratedCard.needsInput || []);
    setIsAiModalOpen(false);
    setAiGeneratedCard(null);
    setAiPrompt('');
  };

  return (
    <div className="space-y-6" data-testid="task-wizard">
      {/* Screen reader announcements for step changes */}
      <div id={screenReaderLiveId} className="sr-only" aria-live="polite" aria-atomic="true">
        {stepAnnounce}
      </div>

      {/* Top Banner with Actions */}
      <div className="flex flex-col gap-4 rounded-card border border-surface-border bg-surface-card p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-brand-text">
            Scope Clarity Card Wizard
          </span>
          <h1 className="font-display text-2xl font-bold text-surface-heading sm:text-3xl">
            Create Verified Task Scope
          </h1>
          <p className="font-body text-xs text-surface-muted mt-0.5">
            A precise scope card guarantees clear deliverables, transparent effort, and protected revision limits.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsAiModalOpen(true)}
            leftIcon={<Sparkles className="h-4 w-4 text-brand-text" />}
          >
            Draft from a Paragraph
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleSaveDraft}
            isLoading={draftMutation.isPending}
            leftIcon={<Save className="h-4 w-4" />}
          >
            Save as Draft
          </Button>
        </div>
      </div>

      {draftSavedMessage && (
        <div
          role="status"
          className="rounded-card border border-leaf/30 bg-leaf/10 p-3 text-xs font-semibold text-[#15803d] dark:text-green-400"
        >
          {draftSavedMessage}
        </div>
      )}

      {fieldErrors.general && (
        <div
          role="alert"
          className="rounded-card border border-danger/30 bg-danger/10 p-3 text-xs font-semibold text-danger dark:text-red-400"
        >
          {fieldErrors.general}
        </div>
      )}

      {/* Stepper Bar */}
      <nav aria-label="Task Wizard Progress" className="rounded-card border border-surface-border bg-surface-card p-4 shadow-soft">
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {WIZARD_STEPS.map((s) => {
            const isCompleted = currentStep > s.id;
            const isCurrent = currentStep === s.id;
            return (
              <li key={s.id} className="relative">
                <button
                  type="button"
                  onClick={() => setCurrentStep(s.id)}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`flex w-full flex-col text-left transition-colors duration-micro rounded-chip p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal ${
                    isCurrent
                      ? 'bg-brand-soft border border-teal/30'
                      : 'hover:bg-surface-mutedBg'
                  }`}
                >
                  <span
                    className={`flex items-center gap-1.5 text-xs font-bold ${
                      isCurrent ? 'text-brand-text' : isCompleted ? 'text-[#166534] dark:text-[#15803d] dark:text-green-400' : 'text-[#4B5563] dark:text-surface-muted'
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#166534] dark:text-[#15803d] dark:text-green-400 shrink-0" />
                    ) : (
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-sand-dark/30 text-[10px] text-surface-heading">
                        {s.id}
                      </span>
                    )}
                    Step {s.id}
                  </span>
                  <span className="font-display text-xs font-bold text-surface-heading truncate mt-0.5">
                    {s.title}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Main Wizard Form & Live Preview Layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Form Steps (7 cols) */}
        <div className="space-y-6 lg:col-span-7">
          <Card className="border border-surface-border bg-surface-card p-6 shadow-soft sm:p-7">
            {/* Step Heading with focusability */}
            <div className="mb-6 border-b border-surface-border pb-4">
              <h2
                ref={stepHeadingRef}
                tabIndex={-1}
                className="font-display text-xl font-bold text-surface-heading focus:outline-none"
              >
                {WIZARD_STEPS[currentStep - 1].title}
              </h2>
              <p className="font-body text-xs text-surface-muted mt-1">
                {WIZARD_STEPS[currentStep - 1].description}
              </p>
            </div>

            {/* Step 1: Basics & Category */}
            {currentStep === 1 && (
              <div className="space-y-5" data-testid="step-1-content">
                <Input
                  label="Task Title"
                  id="task-title"
                  variant="light"
                  value={formData.title}
                  onChange={(e) => handleFieldChange('title', e.target.value)}
                  placeholder="e.g. Audit Campus Food Waste Data"
                  error={fieldErrors.title}
                  hint="Provide a clear, descriptive action title (at least 5 characters)."
                  required
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <Select
                    label="Task Category"
                    id="task-category"
                    variant="light"
                    value={formData.category}
                    onChange={(e) => handleFieldChange('category', e.target.value)}
                    options={[
                      { value: 'Campus Initiative', label: 'Campus Initiative' },
                      { value: 'Research Initiative', label: 'Research Initiative' },
                      { value: 'Department Operations', label: 'Department Operations' },
                      { value: 'Community Project', label: 'Community Project' },
                      { value: 'Student Life', label: 'Student Life & Wellbeing' },
                    ]}
                  />

                  <Select
                    label="UN SDG Alignment"
                    id="task-sdg"
                    variant="light"
                    value={formData.sdgNumber}
                    onChange={(e) => handleFieldChange('sdgNumber', e.target.value)}
                    options={SDG_OPTIONS}
                  />
                </div>

                <div className="rounded-card border border-surface-border bg-surface-mutedBg p-4 flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="green-task-toggle"
                    checked={formData.isGreen}
                    onChange={(e) => handleFieldChange('isGreen', e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-teal/30 text-brand-text focus:ring-teal cursor-pointer"
                  />
                  <div>
                    <label
                      htmlFor="green-task-toggle"
                      className="font-display text-sm font-bold text-surface-heading flex items-center gap-1.5 cursor-pointer"
                    >
                      <Leaf className="h-4 w-4 text-[#15803d] dark:text-green-400" /> Green Task Certification
                    </label>
                    <p className="font-body text-xs text-surface-muted mt-0.5">
                      Badge this task as contributing directly to campus environmental sustainability, clean energy, or waste reduction.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Deliverable & Criteria */}
            {currentStep === 2 && (
              <div className="space-y-5" data-testid="step-2-content">
                <Textarea
                  label="Deliverable Specification"
                  id="task-deliverable"
                  variant="light"
                  rows={3}
                  value={formData.deliverable}
                  onChange={(e) => handleFieldChange('deliverable', e.target.value)}
                  placeholder="e.g. Cleaned spreadsheet (.csv or Google Sheet link) + brief 1-paragraph summary of discrepancies found."
                  hint="State exactly what file, link, or document the student must submit (at least 10 characters)."
                  error={fieldErrors.deliverable}
                  required
                />

                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-display text-sm font-bold text-surface-heading">
                        Acceptance Criteria Checklist
                      </h3>
                      <p className="font-body text-xs text-surface-muted">
                        Unambiguous checklist items for verifying completed work (1 to 5 criteria).
                      </p>
                    </div>
                    {formData.criteria.length < 5 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={handleAddCriterion}
                        leftIcon={<Plus className="h-3.5 w-3.5" />}
                      >
                        Add Criterion
                      </Button>
                    )}
                  </div>

                  {needsInputFields.includes('criteria') && (
                    <div className="rounded-chip border border-amber/30 bg-amber/10 px-3 py-1 text-xs font-semibold text-[#92400E] dark:text-[#FCD34D] flex items-center gap-1.5">
                      <AlertCircle className="h-3.5 w-3.5" /> Please review and verify the criteria suggested by AI.
                    </div>
                  )}

                  {fieldErrors.criteria && (
                    <p className="font-body text-xs text-danger dark:text-red-400 font-medium">{fieldErrors.criteria}</p>
                  )}

                  <div className="space-y-2.5">
                    {formData.criteria.map((criterion, idx) => (
                      <div key={criterion.id || idx} className="flex items-center gap-2">
                        <span className="font-bold text-xs text-brand-text min-w-[20px]">{idx + 1}.</span>
                        <input
                          type="text"
                          aria-label={`Criterion ${idx + 1}`}
                          value={criterion.text}
                          onChange={(e) => handleUpdateCriterion(idx, e.target.value)}
                          placeholder="e.g. Date formats standardized to ISO 8601"
                          className="w-full rounded-chip border border-surface-border bg-surface-card px-3.5 py-2 text-xs text-surface-heading placeholder:text-[#4B5563] dark:placeholder:text-surface-muted focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal"
                        />
                        {formData.criteria.length > 1 && (
                          <button
                            type="button"
                            aria-label={`Remove criterion ${idx + 1}`}
                            onClick={() => handleRemoveCriterion(idx)}
                            className="rounded-chip p-2 text-surface-muted hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Skills & Levels */}
            {currentStep === 3 && (
              <div className="space-y-5" data-testid="step-3-content">
                <div className="flex items-center justify-between border-b border-surface-border pb-3">
                  <div>
                    <h3 className="font-display text-sm font-bold text-surface-heading">Required Skills</h3>
                    <p className="font-body text-xs text-surface-muted">
                      Assign up to 4 controlled campus skills and competency levels.
                    </p>
                  </div>
                  {formData.skills.length < 4 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={handleAddSkill}
                      leftIcon={<Plus className="h-3.5 w-3.5" />}
                    >
                      Add Skill
                    </Button>
                  )}
                </div>

                {fieldErrors.skills && (
                  <p className="font-body text-xs text-danger dark:text-red-400 font-medium">{fieldErrors.skills}</p>
                )}

                <div className="space-y-3">
                  {formData.skills.map((skill, idx) => (
                    <div
                      key={idx}
                      className="flex flex-wrap items-center gap-3 rounded-card border border-surface-border bg-surface-mutedBg p-3 sm:flex-nowrap"
                    >
                      <div className="w-full sm:w-1/2">
                        <Select
                          label={`Skill ${idx + 1}`}
                          id={`skill-select-${idx}`}
                          variant="light"
                          value={skill.name}
                          onChange={(e) => handleUpdateSkill(idx, 'name', e.target.value)}
                          options={CONTROLLED_SKILLS.map((s) => ({ value: s, label: s }))}
                        />
                      </div>

                      <div className="w-1/2 sm:w-1/4">
                        <Select
                          label="Level"
                          id={`skill-level-${idx}`}
                          variant="light"
                          value={skill.level}
                          onChange={(e) => handleUpdateSkill(idx, 'level', e.target.value)}
                          options={[
                            { value: 'Level 1', label: 'Level 1 (Basic)' },
                            { value: 'Level 2', label: 'Level 2 (Proficient)' },
                            { value: 'Level 3', label: 'Level 3 (Advanced)' },
                          ]}
                        />
                      </div>

                      <div className="w-1/2 sm:w-1/4">
                        <Select
                          label="Weight"
                          id={`skill-weight-${idx}`}
                          variant="light"
                          value={skill.weight || 'primary'}
                          onChange={(e) => handleUpdateSkill(idx, 'weight', e.target.value)}
                          options={[
                            { value: 'primary', label: 'Primary' },
                            { value: 'secondary', label: 'Secondary' },
                          ]}
                        />
                      </div>

                      {formData.skills.length > 1 && (
                        <button
                          type="button"
                          aria-label={`Remove skill ${skill.name}`}
                          onClick={() => handleRemoveSkill(idx)}
                          className="mt-6 rounded-chip p-2 text-surface-muted hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 4: Effort & Timeline */}
            {currentStep === 4 && (
              <div className="space-y-6" data-testid="step-4-content">
                {/* Visible Slider for Effort Hours */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="effort-hours-slider"
                      className="font-display text-sm font-semibold text-surface-heading"
                    >
                      Estimated Student Effort (Hours)
                    </label>
                    <span className="font-display text-base font-extrabold text-brand-text">
                      {formData.effortHours} {formData.effortHours === 1 ? 'hour' : 'hours'}
                    </span>
                  </div>
                  <p className="font-body text-xs text-surface-muted mb-3">
                    Micro-tasks should range from 1 to 20 hours to fit into student study schedules.
                  </p>

                  <div className="relative py-2">
                    <input
                      type="range"
                      id="effort-hours-slider"
                      min={1}
                      max={20}
                      step={1}
                      value={formData.effortHours}
                      onChange={(e) => handleFieldChange('effortHours', parseInt(e.target.value, 10))}
                      onKeyDown={handleSliderKeyDown}
                      className="w-full h-2.5 rounded-full appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-teal"
                      style={{
                        background: `linear-gradient(to right, #0F766E 0%, #0F766E ${
                          ((formData.effortHours - 1) / 19) * 100
                        }%, #6B7280 ${((formData.effortHours - 1) / 19) * 100}%, #6B7280 100%)`,
                      }}
                      aria-label="Estimated Student Effort (Hours)"
                      aria-valuemin={1}
                      aria-valuemax={20}
                      aria-valuenow={formData.effortHours}
                      aria-valuetext={`${formData.effortHours} hours`}
                    />
                    <div className="flex justify-between text-[11px] font-semibold text-surface-muted mt-1.5">
                      <span>1 hr</span>
                      <span>5 hrs</span>
                      <span>10 hrs</span>
                      <span>15 hrs</span>
                      <span>20 hrs</span>
                    </div>
                  </div>
                  {fieldErrors.effort && (
                    <p className="font-body text-xs text-danger dark:text-red-400 font-medium mt-1">{fieldErrors.effort}</p>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2 pt-2 border-t border-surface-border">
                  <Input
                    label="Target Due Date"
                    id="task-due-date"
                    type="date"
                    variant="light"
                    value={formData.dueDate}
                    onChange={(e) => handleFieldChange('dueDate', e.target.value)}
                    error={fieldErrors.dueDate}
                    required
                  />

                  <div className="rounded-card border border-surface-border bg-surface-mutedBg p-3.5 text-xs text-surface-muted">
                    <span className="font-bold text-surface-heading flex items-center gap-1.5 mb-1">
                      <Clock className="h-3.5 w-3.5 text-brand-text" /> Completion Guarantee
                    </span>
                    Students receive automatic reminders 48 hours and 24 hours prior to deadline.
                  </div>
                </div>
              </div>
            )}

            {/* Step 5: Compensation & Revisions */}
            {currentStep === 5 && (
              <div className="space-y-6" data-testid="step-5-content">
                <div>
                  <h3 className="font-display text-sm font-bold text-surface-heading mb-1">
                    Compensation Model
                  </h3>
                  <p className="font-body text-xs text-surface-muted mb-3">
                    Choose whether this is a volunteer micro-task or an outside-funded stipend task.
                  </p>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => handleFieldChange('compensationType', 'Volunteer')}
                      className={`flex flex-col rounded-card border p-4 text-left transition-all duration-micro ${
                        formData.compensationType === 'Volunteer'
                          ? 'border-teal bg-brand-soft shadow-soft'
                          : 'border-surface-border bg-surface-card hover:bg-surface-mutedBg'
                      }`}
                    >
                      <span className="font-display text-sm font-bold text-surface-heading">Volunteer Micro-Task</span>
                      <span className="text-xs text-surface-muted mt-1">
                        Students earn verified Impact Passport hours and virtual SkillCoins ({formData.rewardCoins} coins).
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleFieldChange('compensationType', 'Paid')}
                      className={`flex flex-col rounded-card border p-4 text-left transition-all duration-micro ${
                        formData.compensationType === 'Paid'
                          ? 'border-teal bg-brand-soft shadow-soft'
                          : 'border-surface-border bg-surface-card hover:bg-surface-mutedBg'
                      }`}
                    >
                      <span className="font-display text-sm font-bold text-surface-heading">Paid Task Stipend</span>
                      <span className="text-xs text-surface-muted mt-1">
                        Amount is paid by the college outside the app. SkillCoins have no cash value.
                      </span>
                    </button>
                  </div>
                </div>

                {formData.compensationType === 'Paid' && (
                  <div className="rounded-card border border-surface-border bg-surface-mutedBg p-4 space-y-3">
                    <Input
                      label="Stipend Amount ($ USD)"
                      id="task-paid-amount"
                      type="number"
                      variant="light"
                      min={10}
                      value={formData.paidAmount}
                      onChange={(e) => handleFieldChange('paidAmount', parseInt(e.target.value, 10) || 0)}
                      hint="Paid by the college outside the app directly through your departmental bursar/payroll."
                    />
                    <div className="rounded-chip border border-surface-border bg-surface-card px-3 py-1.5 text-xs text-[#0B5C55] dark:text-teal-soft font-semibold">
                      Notice: Money is only a label on SkillBridge. Compensation is disbursed by the college outside the app.
                    </div>
                  </div>
                )}

                <div className="border-t border-surface-border pt-4">
                  <Select
                    label="Revision Limit (Iterations)"
                    id="task-revision-limit"
                    variant="light"
                    value={String(formData.revisionLimit)}
                    onChange={(e) => handleFieldChange('revisionLimit', parseInt(e.target.value, 10))}
                    options={[
                      { value: '1', label: '1 Revision (Fast turnaround)' },
                      { value: '2', label: '2 Revisions (Standard campus baseline)' },
                      { value: '3', label: '3 Revisions (Iterative creative project)' },
                    ]}
                  />
                  <p className="font-body text-xs text-surface-muted mt-1">
                    Protects student time. Once the limit is reached, work must either be accepted or escalated.
                  </p>
                </div>

                <div className="border-t border-surface-border pt-4">
                  <Select
                    label="Team Size"
                    id="task-team-size"
                    variant="light"
                    value={String(formData.teamSize || 1)}
                    onChange={(e) => handleFieldChange('teamSize', parseInt(e.target.value, 10))}
                    options={[
                      { value: '1', label: '1 Student (Solo task)' },
                      { value: '2', label: '2 Students (Collaborative pair)' },
                      { value: '3', label: '3 Students (Small sprint team)' },
                    ]}
                  />
                  <p className="font-body text-xs text-surface-muted mt-1">
                    1 for solo tasks, 2-3 for small collaborative sprints.
                  </p>
                </div>
              </div>
            )}

            {/* Navigation & Submission Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-6 border-t border-surface-border mt-6">
              <div>
                {currentStep > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentStep((prev) => prev - 1)}
                    leftIcon={<ArrowLeft className="h-4 w-4" />}
                  >
                    Previous Step
                  </Button>
                )}
              </div>

              <div className="flex items-center gap-3">
                {currentStep < 5 ? (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => setCurrentStep((prev) => prev + 1)}
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    Next: {WIZARD_STEPS[currentStep].title}
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    disabled={!isFormCompletelyValid}
                    isLoading={publishMutation.isPending}
                    onClick={handlePublish}
                    rightIcon={<Send className="h-4 w-4" />}
                  >
                    Publish Verified Scope Card
                  </Button>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Live Checklist & ScopeCardPreview (5 cols) */}
        <div className="space-y-6 lg:col-span-5">
          {/* Live Validation Checklist */}
          <Card className="border border-surface-border bg-surface-card p-5 shadow-soft">
            <h3 className="font-display text-sm font-bold text-surface-heading flex items-center justify-between">
              <span>Clarity Requirements Checklist</span>
              <span
                className={`text-xs font-bold rounded-chip px-2 py-0.5 ${
                  isFormCompletelyValid ? 'bg-leaf/15 text-[#15803d] dark:text-green-400' : 'bg-amber/15 text-amber-900'
                }`}
              >
                {isFormCompletelyValid ? 'All Met' : 'Incomplete'}
              </span>
            </h3>

            <ul className="mt-3 space-y-2 text-xs">
              <li className="flex items-center gap-2">
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 ${hasValidTitle ? 'text-[#15803d] dark:text-green-400' : 'text-sand-dark/50'}`}
                />
                <span className={hasValidTitle ? 'text-surface-heading font-medium' : 'text-surface-muted'}>
                  Clear task title (at least 5 characters)
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 ${hasValidDeliverable ? 'text-[#15803d] dark:text-green-400' : 'text-sand-dark/50'}`}
                />
                <span className={hasValidDeliverable ? 'text-surface-heading font-medium' : 'text-surface-muted'}>
                  Deliverable specification (at least 10 characters)
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 ${hasValidCriteria ? 'text-[#15803d] dark:text-green-400' : 'text-sand-dark/50'}`}
                />
                <span className={hasValidCriteria ? 'text-surface-heading font-medium' : 'text-surface-muted'}>
                  At least 1 verifiable acceptance criterion ({validCriteriaCount})
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 ${hasValidSkills ? 'text-[#15803d] dark:text-green-400' : 'text-sand-dark/50'}`}
                />
                <span className={hasValidSkills ? 'text-surface-heading font-medium' : 'text-surface-muted'}>
                  At least 1 required skill assigned
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 ${hasValidDueDate ? 'text-[#15803d] dark:text-green-400' : 'text-sand-dark/50'}`}
                />
                <span className={hasValidDueDate ? 'text-surface-heading font-medium' : 'text-surface-muted'}>
                  Valid target due date selected
                </span>
              </li>
            </ul>
          </Card>

          {/* ScopeCardPreview Real-Time Mirror */}
          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
              Live Scope Card Preview
            </span>
            <ScopeCardPreview
              task={previewTask}
              compact={true}
              showStamp={isFormCompletelyValid}
            />
          </div>
        </div>
      </div>

      {/* AI Assistant Modal Dialog */}
      <Dialog
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        title="AI Scope Assistant: Draft from a Paragraph"
        description="Paste your project brief, email, or meeting notes below. Gemini will extract a structured Scope Clarity Card, identifying any fields that require your confirmation."
      >
        <div className="space-y-4">
          <Textarea
            label="Project Description Paragraph"
            id="ai-prompt-input"
            variant="light"
            rows={4}
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder="e.g. We need a student to digitize botanical specimens from the herbarium, scan them at 600 DPI, and enter the Latin names into a spreadsheet. Around 5 hours."
          />

          {aiErrorMessage && (
            <p className="font-body text-xs text-danger dark:text-red-400 font-medium">{aiErrorMessage}</p>
          )}

          {aiGeneratedCard && (
            <div className="rounded-card border border-surface-border bg-surface-mutedBg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-bold text-surface-heading">Proposed Scope Card</span>
                <Badge variant="teal" size="sm">
                  Generated by AI
                </Badge>
              </div>

              <div className="text-xs space-y-1.5 text-surface-heading">
                <p>
                  <strong>Title:</strong> {aiGeneratedCard.title}
                </p>
                <p>
                  <strong>Deliverable:</strong> {aiGeneratedCard.deliverable}
                </p>
                <p>
                  <strong>Effort:</strong> {aiGeneratedCard.effort} &bull; <strong>Skills:</strong>{' '}
                  {aiGeneratedCard.skills?.map((s) => s.name).join(', ')}
                </p>
              </div>

              {aiGeneratedCard.needsInput && aiGeneratedCard.needsInput.length > 0 && (
                <div className="rounded-card border border-amber/30 bg-amber/15 p-2.5 text-xs text-amber-900 font-medium">
                  <strong>Requires User Review:</strong> The fields [
                  {aiGeneratedCard.needsInput.join(', ')}] were estimated and should be checked.
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-surface-border">
            {!aiGeneratedCard ? (
              <Button
                type="button"
                variant="primary"
                disabled={aiPrompt.trim().length < 10}
                isLoading={aiMutation.isPending}
                onClick={() => aiMutation.mutate(aiPrompt)}
              >
                Generate Scope Card
              </Button>
            ) : (
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setAiGeneratedCard(null)}
                >
                  Try Again
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  onClick={handleApplyAiDraft}
                >
                  Confirm &amp; Apply AI Draft
                </Button>
              </div>
            )}
          </div>
        </div>
      </Dialog>
    </div>
  );
}

export default TaskWizard;

