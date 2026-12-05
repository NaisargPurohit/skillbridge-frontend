import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  ExternalLink,
  Save,
  CheckCircle,
  AlertCircle,
  Clock,
  GraduationCap,
} from 'lucide-react';
import { apiClient } from '../lib/api/client.js';
import { queryKeys } from '../lib/api/query.js';
import { useAuth } from '../features/auth/useAuth.js';
import { useRole } from '../features/auth/useRole.js';
import { Textarea } from '../components/ui/Textarea.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import {
  CompletenessBar,
  ProfileSkillsManager,
  SdgSelector,
  LinksEditor,
  WeeklyHoursSlider,
  PrivacyToggles,
  getProfileDraft,
  setProfileDraft,
  clearProfileDraft,
  normalizeStudentProfile,
  toStudentProfilePayload,
  toProfileStringArray,
} from '../features/profile/index.js';

export function ProfilePage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { role, isRequester, isAdmin } = useRole();

  // Non-student role handling (organisation coordinator or admin)
  const isStudent = !isRequester && !isAdmin;

  // Fetch full student profile from /api/students/me
  const {
    data: studentData,
    isLoading,
    isError,
    error: loadError,
    refetch,
  } = useQuery({
    queryKey: queryKeys.students.me,
    queryFn: async () => { const res = await apiClient.get('/api/students/me'); return res?.data ?? res; },
    enabled: isStudent,
  });

  // Local form state
  const [formData, setFormData] = useState({
    bio: '',
    skills: [],
    interests: '',
    sdgInterests: [],
    weeklyHours: 8,
    links: [],
    hideFromSearch: false,
    passportPublic: true,
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [saveSuccessMessage, setSaveSuccessMessage] = useState('');
  const [hasUnsavedDraft, setHasUnsavedDraft] = useState(false);
  const initialDataLoadedRef = useRef(false);

  // Initialize form data from server or memory draft
  useEffect(() => {
    if (studentData && !initialDataLoadedRef.current) {
      const normalized = normalizeStudentProfile(studentData);
      const memoryDraft = getProfileDraft();
      if (memoryDraft) {
        const draftInterests = toProfileStringArray(memoryDraft.interests).join(', ');
        setFormData({
          bio: typeof memoryDraft.bio === 'string' ? memoryDraft.bio : normalized.bio,
          skills: Array.isArray(memoryDraft.skills) ? memoryDraft.skills : normalized.skills,
          interests: memoryDraft.interests !== undefined ? draftInterests : normalized.interestsText,
          sdgInterests: Array.isArray(memoryDraft.sdgInterests)
            ? memoryDraft.sdgInterests
            : normalized.sdgInterests,
          weeklyHours: memoryDraft.weeklyHours ?? normalized.weeklyHours,
          links: Array.isArray(memoryDraft.links) ? memoryDraft.links : normalized.links,
          hideFromSearch: normalized.hideFromSearch,
          passportPublic: normalized.passportPublic,
        });
        setHasUnsavedDraft(true);
      } else {
        setFormData({
          bio: normalized.bio,
          skills: normalized.skills,
          interests: normalized.interestsText,
          sdgInterests: normalized.sdgInterests,
          weeklyHours: normalized.weeklyHours,
          links: normalized.links,
          hideFromSearch: normalized.hideFromSearch,
          passportPublic: normalized.passportPublic,
        });
      }
      initialDataLoadedRef.current = true;
    }
  }, [studentData]);

  // Sync state changes to in-memory draft
  const updateFormField = (field, value) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value };
      // Save draft strictly in memory only (no localStorage)
      setProfileDraft(updated);
      setHasUnsavedDraft(true);
      return updated;
    });

    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    setSaveSuccessMessage('');
  };

  // Mutation for saving profile (PUT /api/students/me)
  const saveMutation = useMutation({
    mutationFn: async (payload) => { const res = await apiClient.put('/api/students/me', payload); return res?.data ?? res; },
    onSuccess: (updated) => {
      clearProfileDraft();
      setHasUnsavedDraft(false);
      setFieldErrors({});
      setSaveSuccessMessage('Profile saved successfully! Your changes are live.');
      queryClient.setQueryData(queryKeys.students.me, updated);
      queryClient.invalidateQueries(queryKeys.students.all);
      queryClient.invalidateQueries(queryKeys.auth.me);
    },
    onError: (err) => {
      if (err?.code === 'VALIDATION_ERROR' && err?.details) {
        const formatted = {};
        if (Array.isArray(err.details)) {
          err.details.forEach((item) => {
            if (item?.field && item?.message) {
              formatted[item.field] = item.message;
            }
          });
        } else if (typeof err.details === 'object') {
          Object.entries(err.details).forEach(([key, val]) => {
            formatted[key] = Array.isArray(val) ? val.join(' ') : String(val);
          });
        }
        setFieldErrors(
          Object.keys(formatted).length > 0
            ? formatted
            : { form: err?.message || 'Validation failed.' }
        );
      } else {
        setFieldErrors({
          form: err?.message || 'Failed to save profile. Please try again.',
        });
      }
    },
  });

  // Privacy toggle mutation (updates toggle state immediately on server via PATCH /api/students/me/visibility)
  const privacyMutation = useMutation({
    mutationFn: async (patch) => {
      const payload = {};
      if (patch.hidden !== undefined) payload.hidden = patch.hidden;
      if (patch.hideFromSearch !== undefined) payload.hidden = patch.hideFromSearch;
      if (patch.passportVisible !== undefined) payload.passportVisible = patch.passportVisible;
      if (patch.passportPublic !== undefined) payload.passportVisible = patch.passportPublic;
      const res = await apiClient.patch('/api/students/me/visibility', payload);
      return res?.data ?? res;
    },
    onSuccess: (updated) => {
      setFormData((prev) => ({
        ...prev,
        hideFromSearch: updated?.hidden ?? updated?.hideFromSearch ?? prev.hideFromSearch,
        passportPublic: updated?.passportVisible ?? updated?.passportPublic ?? prev.passportPublic,
      }));
      queryClient.setQueryData(queryKeys.students.me, (old) => ({
        ...old,
        ...updated,
        hideFromSearch: updated?.hidden ?? updated?.hideFromSearch ?? old?.hideFromSearch,
        passportPublic: updated?.passportVisible ?? updated?.passportPublic ?? old?.passportPublic,
      }));
      queryClient.invalidateQueries(queryKeys.students.all);
      setSaveSuccessMessage('Privacy settings updated.');
    },
    onError: (err) => {
      setFieldErrors({
        privacy: err?.message || 'Failed to update privacy settings.',
      });
    },
  });

  const handleToggleHideSearch = (newVal) => {
    privacyMutation.mutate({ hidden: newVal, hideFromSearch: newVal });
  };

  const handleTogglePassportPublic = (newVal) => {
    privacyMutation.mutate({ passportVisible: newVal, passportPublic: newVal });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSaveSuccessMessage('');
    setFieldErrors({});

    // Client-side quick check
    if (formData.bio.length > 500) {
      setFieldErrors({ bio: 'Bio must not exceed 500 characters.' });
      return;
    }
    if (formData.skills.length > 15) {
      setFieldErrors({ skills: 'Maximum of 15 skills allowed.' });
      return;
    }
    if (formData.links.length > 5) {
      setFieldErrors({ links: 'Maximum of 5 links allowed.' });
      return;
    }

    saveMutation.mutate(toStudentProfilePayload(formData));
  };

  // View for Requester / Admin users (Organisation details or platform oversight)
  if (!isStudent) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-surface-heading sm:text-3xl">
            {isRequester ? 'Organisation Profile' : 'Platform Administration'}
          </h1>
          <p className="mt-1 font-body text-sm text-[#4B5563] dark:text-surface-muted">
            {isRequester
              ? 'Campus organisation details and task coordinator credentials.'
              : 'System administrator oversight.'}
          </p>
        </div>

        <div className="rounded-card border border-surface-border bg-surface-card p-6 shadow-soft sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user?.name || 'Avatar'}
                className="h-20 w-20 rounded-full border-2 border-teal object-cover shadow-soft"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-teal text-2xl font-bold text-sand shadow-soft">
                {(user?.name || 'U')[0]}
              </div>
            )}
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl font-bold text-surface-heading">{user?.name}</h2>
                <Badge variant="teal" size="sm" className="capitalize">
                  {role}
                </Badge>
              </div>
              <p className="text-xs text-[#4B5563] dark:text-surface-muted">
                {isRequester ? user?.organization || 'University Green Initiative' : 'Campus Governance'}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6" role="status" aria-label="Loading profile...">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
        <Skeleton className="h-28 w-full rounded-card" />
        <Skeleton className="h-64 w-full rounded-card" />
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 rounded-card border border-danger/30 bg-surface-card p-6 shadow-soft">
        <div className="flex items-center gap-2 text-danger dark:text-red-400">
          <AlertCircle className="h-5 w-5" />
          <h2 className="font-display text-lg font-bold">Failed to load profile</h2>
        </div>
        <p className="text-sm text-[#4B5563] dark:text-surface-muted">
          {loadError?.message || 'An error occurred while fetching your profile details.'}
        </p>
        <Button variant="outline" size="sm" onClick={() => refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  // User ID from /api/me (via useAuth hook) with studentData fallback
  const studentId = user?.id || studentData?.id;
  const passportId = user?.passportId || studentData?.passportId || user?.id || studentData?.id;

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      {/* Header and Public Profile Preview Link */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-surface-heading sm:text-3xl">
            Student Profile &amp; Skills
          </h1>
          <p className="mt-1 font-body text-sm text-[#4B5563] dark:text-surface-muted">
            Manage your verified capabilities, weekly availability, and privacy settings.
          </p>
        </div>

        {studentId && (
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to={`/students/${studentId}`}
              className="inline-flex items-center gap-1.5 rounded-chip border border-teal/30 bg-surface-card px-3.5 py-2 text-xs font-semibold text-brand-text shadow-soft transition-colors hover:bg-teal-soft/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
            >
              <span>View Public Profile</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>

      {/* Profile Completeness Bar */}
      <CompletenessBar profile={formData} />

      {/* Global Notifications */}
      {saveSuccessMessage && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-md border border-leaf/30 bg-leaf/10 p-3.5 text-xs font-semibold text-[#15803d] dark:text-green-400"
        >
          <CheckCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{saveSuccessMessage}</span>
        </div>
      )}

      {fieldErrors.form && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-md border border-danger/30 bg-danger/10 p-3.5 text-xs font-semibold text-danger dark:text-red-400"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{fieldErrors.form}</span>
        </div>
      )}

      {/* Main Profile Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-6 rounded-card border border-surface-border bg-surface-card p-6 shadow-soft sm:p-8">
          {/* Identity Info Banner */}
          <div className="flex flex-col gap-4 border-b border-surface-border pb-6 sm:flex-row sm:items-center">
            {studentData?.avatarUrl ? (
              <img
                src={studentData.avatarUrl}
                alt={studentData.name}
                className="h-16 w-16 rounded-full border-2 border-teal object-cover shadow-soft"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-teal text-xl font-bold text-sand shadow-soft">
                {(studentData?.name || 'S')[0]}
              </div>
            )}
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl font-bold text-surface-heading">
                  {studentData?.name}
                </h2>
                <Badge variant="teal" size="sm">
                  Verified Student
                </Badge>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#4B5563] dark:text-surface-muted">
                <span className="flex items-center gap-1">
                  <GraduationCap className="h-3.5 w-3.5 text-brand-text" aria-hidden="true" />
                  <span>{studentData?.university || 'Campus Network'}</span>
                </span>
                <span>&bull;</span>
                <span className="text-[#0B5C55] dark:text-teal-soft font-semibold">
                  {studentData?.email} (Private to you)
                </span>
              </div>
            </div>
          </div>

          {/* Bio Field (max 500 with counter) */}
          <div className="space-y-1">
            <Textarea
              label="Bio"
              maxLength={500}
              rows={4}
              variant="light"
              value={formData.bio}
              onChange={(e) => updateFormField('bio', e.target.value)}
              placeholder="Tell campus organisations about your academic interests, background, and what kinds of tasks you want to tackle..."
              error={fieldErrors.bio}
              hint="Max 500 characters. Keep it focused on your skills and community goals."
            />
          </div>

          {/* Skills Picker Section (max 15, level 1-5, no duplicates) */}
          <ProfileSkillsManager
            skills={formData.skills}
            onChange={(newSkills) => updateFormField('skills', newSkills)}
            error={fieldErrors.skills}
          />

          {/* Topic Interests Field */}
          <div className="space-y-1">
            <Input
              label="Topic Interests"
              variant="light"
              value={formData.interests}
              onChange={(e) => updateFormField('interests', e.target.value)}
              placeholder="e.g. Campus sustainability, climate metrics, open data, renewable energy"
              error={fieldErrors.interests}
              hint="Comma-separated topics to help match relevant campus projects."
            />
          </div>

          {/* SDG Interests Chips (1 to 17) */}
          <SdgSelector
            value={formData.sdgInterests}
            onChange={(newSdgs) => updateFormField('sdgInterests', newSdgs)}
            error={fieldErrors.sdgInterests}
          />

          {/* Weekly Hours Availability Slider */}
          <WeeklyHoursSlider
            value={formData.weeklyHours}
            onChange={(newHours) => updateFormField('weeklyHours', newHours)}
            error={fieldErrors.weeklyHours}
          />

          {/* External Links Editor (up to 5 links, validated http or https) */}
          <LinksEditor
            links={formData.links}
            onChange={(newLinks) => updateFormField('links', newLinks)}
            error={fieldErrors.links}
          />
        </div>

        {/* Privacy Toggles Section */}
        <PrivacyToggles
          hideFromSearch={formData.hideFromSearch}
          passportPublic={formData.passportPublic}
          passportId={passportId}
          onToggleHideSearch={handleToggleHideSearch}
          onTogglePassportPublic={handleTogglePassportPublic}
          isUpdating={privacyMutation.isPending}
        />
        {fieldErrors.privacy && (
          <p role="alert" className="text-xs font-semibold text-danger dark:text-red-400">
            {fieldErrors.privacy}
          </p>
        )}

        {/* Bottom Save Bar */}
        <div className="sticky bottom-4 z-20 flex flex-col gap-3 rounded-card border border-surface-border bg-surface-card/95 p-4 shadow-soft-lg backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs">
            {hasUnsavedDraft ? (
              <span className="flex items-center gap-1.5 font-semibold text-[#92400E] dark:text-[#FCD34D]">
                <Clock className="h-4 w-4" aria-hidden="true" />
                <span>Unsaved draft in memory</span>
              </span>
            ) : (
              <span className="flex items-center gap-1.5 font-semibold text-[#166534] dark:text-green-300">
                <CheckCircle className="h-4 w-4" aria-hidden="true" />
                <span>All changes saved to server</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={saveMutation.isPending}
              disabled={saveMutation.isPending}
              className="w-full sm:w-auto"
            >
              <Save className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Save Profile
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default ProfilePage;
