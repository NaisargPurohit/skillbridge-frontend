import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { requesterApi } from '../api/requesterApi.js';
import { Card } from '../../../components/ui/Card.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Input } from '../../../components/ui/Input.jsx';
import { Textarea } from '../../../components/ui/Textarea.jsx';
import { Select } from '../../../components/ui/Select.jsx';
import { Badge } from '../../../components/ui/Badge.jsx';
import { Skeleton } from '../../../components/ui/Skeleton.jsx';
import {
  Building2,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ShieldCheck,
} from 'lucide-react';

const CATEGORY_OPTIONS = [
  { value: 'Campus Department', label: 'Campus Department' },
  { value: 'Student Club', label: 'Student Club / Association' },
  { value: 'Research Group', label: 'Research Group / Lab' },
  { value: 'Non-Profit Partner', label: 'Non-Profit Partner' },
  { value: 'Community Initiative', label: 'Community Initiative' },
];

/**
 * OrganisationManager provides the creation, editing, and verification status display
 * for campus organisations. Includes distinct banners for Verified, Pending, and Rejected states.
 */
export function OrganisationManager() {
  const queryClient = useQueryClient();

  const {
    data: orgData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['requester-organisation'],
    queryFn: async () => {
      try {
        const res = await requesterApi.getOrganisation();
        return res?.organisation || res?.data || res || null;
      } catch (err) {
        if (err?.status === 404 || err?.code === 'ORG_NOT_FOUND' || err?.code === 'NOT_FOUND') {
          return null;
        }
        throw err;
      }
    },
    retry: (failureCount, err) => {
      if (err?.status === 404 || err?.code === 'ORG_NOT_FOUND' || err?.code === 'NOT_FOUND') return false;
      return failureCount < 2;
    },
  });

  const [formData, setFormData] = useState({
    name: '',
    department: '',
    category: 'Campus Department',
    website: '',
    description: '',
    advisorName: '',
    advisorEmail: '',
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  // Sync loaded org data into form fields
  useEffect(() => {
    if (orgData) {
      setFormData({
        name: orgData.name || '',
        department: orgData.department || '',
        category: orgData.category || 'Campus Department',
        website: orgData.website || '',
        description: orgData.description || '',
        advisorName: orgData.advisorName || '',
        advisorEmail: orgData.advisorEmail || '',
      });
    }
  }, [orgData]);

  const updateMutation = useMutation({
    mutationFn: (payload) => requesterApi.updateOrganisation(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['requester-organisation'] });
      queryClient.invalidateQueries({ queryKey: ['requester-dashboard'] });
      setSuccessMessage('Organisation profile saved successfully and submitted for verification.');
      setFieldErrors({});
      setTimeout(() => setSuccessMessage(''), 5000);
    },
    onError: (err) => {
      if (err?.details && typeof err?.details === 'object') {
        setFieldErrors(err.details);
      } else {
        setFieldErrors({ general: err?.message || 'Failed to save organisation.' });
      }
    },
  });

  const createMutation = useMutation({
    mutationFn: (payload) => requesterApi.createOrganisation(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['requester-organisation'] });
      queryClient.invalidateQueries({ queryKey: ['requester-dashboard'] });
      setSuccessMessage('Organisation profile created successfully and submitted for verification.');
      setFieldErrors({});
      setTimeout(() => setSuccessMessage(''), 5000);
    },
    onError: (err) => {
      if (err?.details && typeof err?.details === 'object') {
        setFieldErrors(err.details);
      } else {
        setFieldErrors({ general: err?.message || 'Failed to create organisation.' });
      }
    },
  });

  const statusToggleMutation = useMutation({
    mutationFn: ({ status, reason }) =>
      import.meta.env.DEV && import.meta.env.VITE_USE_MOCKS === 'true'
        ? requesterApi.toggleOrganisationStatus(status, reason)
        : Promise.resolve(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['requester-organisation'] });
      queryClient.invalidateQueries({ queryKey: ['requester-dashboard'] });
    },
  });

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Organisation name is required.';
    if (!formData.department.trim()) errors.department = 'Department or division is required.';

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    if (!orgData) {
      createMutation.mutate(formData);
    } else {
      updateMutation.mutate(formData);
    }
  };

  const isNotFound = error?.status === 404 || error?.code === 'ORG_NOT_FOUND' || error?.code === 'NOT_FOUND';

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="org-loading">
        <Skeleton className="h-28 w-full rounded-card" />
        <Skeleton className="h-96 w-full rounded-card" />
      </div>
    );
  }

  if (isError && !isNotFound) {
    return (
      <div
        role="alert"
        className="rounded-card border border-danger/20 bg-danger/5 p-6 text-center"
      >
        <p className="font-body text-sm font-medium text-danger dark:text-red-400">
          {error?.message || 'Failed to load organisation profile.'}
        </p>
        <Button variant="outline" size="sm" onClick={() => refetch()} className="mt-4">
          Try Again
        </Button>
      </div>
    );
  }

  const status = orgData?.status || 'pending';
  const rejectionReason = orgData?.rejectionReason;

  return (
    <div className="space-y-6" data-testid="organisation-manager">
      {/* 1. Status Banner */}
      {!orgData && (
        <div
          data-testid="org-create-banner"
          className="flex items-start gap-3.5 rounded-card border border-teal/30 bg-brand-soft p-5 text-surface-heading shadow-soft"
          role="status"
        >
          <div className="rounded-chip bg-teal/20 p-2 text-brand-text shrink-0">
            <Building2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-base font-bold text-surface-heading">
              Create Your Campus Organisation Profile
            </h2>
            <p className="font-body text-sm text-[#4B5563] dark:text-surface-muted">
              Before creating and publishing micro-tasks, register your campus department, club, or research group.
            </p>
          </div>
        </div>
      )}

      {status === 'verified' && Boolean(orgData) && (
        <div
          data-testid="org-verified-banner"
          className="flex items-start gap-3.5 rounded-card border border-leaf/30 bg-leaf/10 p-5 text-surface-heading shadow-soft"
          role="status"
        >
          <div className="rounded-chip bg-leaf/20 p-2 text-[#15803d] dark:text-green-400 shrink-0">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-base font-bold text-surface-heading">
                Verified Campus Organisation
              </h2>
              <Badge variant="leaf" size="sm">
                Verified
              </Badge>
            </div>
            <p className="font-body text-sm text-[#4B5563] dark:text-surface-muted">
              Your organisation is officially verified by campus administration. Tasks published by
              your team appear immediately on the student discovery board.
            </p>
          </div>
        </div>
      )}

      {status === 'pending' && Boolean(orgData) && (
        <div
          data-testid="org-pending-banner"
          className="flex items-start gap-3.5 rounded-card border border-amber/35 bg-amber/10 p-5 text-surface-heading shadow-soft"
          role="status"
        >
          <div className="rounded-chip bg-amber/20 p-2 text-amber-900 shrink-0">
            <Clock className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-base font-bold text-surface-heading">
                Verification Review Pending
              </h2>
              <Badge variant="amber" size="sm">
                Pending Approval
              </Badge>
            </div>
            <p className="font-body text-sm text-[#4B5563] dark:text-surface-muted">
              Your organisation application is currently under review by campus admins. You can
              draft and preview tasks; once verified, they will publish live to students.
            </p>
          </div>
        </div>
      )}

      {status === 'rejected' && Boolean(orgData) && (
        <div
          data-testid="org-rejected-banner"
          className="flex items-start gap-3.5 rounded-card border border-danger/30 bg-danger/10 p-5 text-surface-heading shadow-soft"
          role="alert"
        >
          <div className="rounded-chip bg-danger/20 p-2 text-danger dark:text-red-400 shrink-0">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-base font-bold text-danger dark:text-red-400">
                Verification Application Rejected
              </h2>
              <Badge variant="danger" size="sm">
                Action Required
              </Badge>
            </div>
            <p className="font-body text-sm text-[#4B5563] dark:text-surface-muted">
              The campus governance team requested revisions before this organisation can be
              approved.
            </p>
            {rejectionReason && (
              <div className="rounded-card border border-danger/20 bg-surface-card/80 p-3 text-xs text-surface-heading font-medium">
                <span className="font-bold text-danger dark:text-red-400">Admin Reason: </span>
                {rejectionReason}
              </div>
            )}
            <p className="font-body text-xs text-surface-muted">
              Please update your profile details below and click &quot;Save &amp; Resubmit&quot;.
            </p>
          </div>
        </div>
      )}

      {/* DEV/Mock verification status switcher (tree-shaken from production builds) */}
      {import.meta.env.DEV && import.meta.env.VITE_USE_MOCKS === 'true' && (
        <div className="rounded-card border border-surface-border bg-brand-soft p-3 text-xs flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-brand-text flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5" /> Mock Verification Switcher (DEV/Demo only):
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => statusToggleMutation.mutate({ status: 'verified' })}
              className={status === 'verified' ? 'bg-teal text-white' : ''}
            >
              Set Verified
            </Button>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => statusToggleMutation.mutate({ status: 'pending' })}
              className={status === 'pending' ? 'bg-amber text-white' : ''}
            >
              Set Pending
            </Button>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() =>
                statusToggleMutation.mutate({
                  status: 'rejected',
                  reason:
                    'Missing required faculty advisor endorsement letter on departmental letterhead.',
                })
              }
              className={status === 'rejected' ? 'bg-danger text-white' : ''}
            >
              Set Rejected
            </Button>
          </div>
        </div>
      )}

      {/* Success banner */}
      {successMessage && (
        <div
          role="status"
          className="rounded-card border border-leaf/30 bg-leaf/10 p-4 text-xs font-semibold text-[#15803d] dark:text-green-400"
        >
          {successMessage}
        </div>
      )}

      {/* 2. Organisation Profile Form */}
      <Card className="border border-surface-border bg-surface-card p-6 shadow-soft sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="border-b border-surface-border pb-4">
            <h2 className="font-display text-lg font-bold text-surface-heading flex items-center gap-2">
              <Building2 className="h-5 w-5 text-brand-text" />
              Organisation Profile Details
            </h2>
            <p className="font-body text-xs text-surface-muted mt-0.5">
              These details are shown on your published Scope Clarity Cards and visible to students.
            </p>
          </div>

          {fieldErrors.general && (
            <p className="font-body text-xs text-danger dark:text-red-400 font-medium">{fieldErrors.general}</p>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Organisation Name"
              id="org-name"
              variant="light"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="e.g. University Green Initiative"
              error={fieldErrors.name}
              required
            />

            <Input
              label="Campus Department / Division"
              id="org-dept"
              variant="light"
              value={formData.department}
              onChange={(e) => handleChange('department', e.target.value)}
              placeholder="e.g. Office of Campus Sustainability"
              error={fieldErrors.department}
              required
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Select
              label="Organisation Category"
              id="org-category"
              variant="light"
              value={formData.category}
              onChange={(e) => handleChange('category', e.target.value)}
              options={CATEGORY_OPTIONS}
            />

            <Input
              label="Official Website or Campus Portal URL"
              id="org-website"
              variant="light"
              type="url"
              value={formData.website}
              onChange={(e) => handleChange('website', e.target.value)}
              placeholder="https://sustainability.skillbridge.edu"
              error={fieldErrors.website}
            />
          </div>

          <Textarea
            label="Organisation Mission & Description"
            id="org-description"
            variant="light"
            rows={4}
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Describe your organisation's purpose, typical micro-tasks, and impact goals..."
            hint="Summarize the core activities and initiatives your team coordinates."
            error={fieldErrors.description}
          />

          <div className="border-t border-surface-border pt-5">
            <h3 className="font-display text-sm font-bold text-surface-heading mb-1">
              Faculty / Departmental Endorsement
            </h3>
            <p className="font-body text-xs text-surface-muted mb-4">
              Required for organisation verification and authenticating student credentials.
            </p>

            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                label="Advisor / Department Head Name"
                id="org-advisor-name"
                variant="light"
                value={formData.advisorName}
                onChange={(e) => handleChange('advisorName', e.target.value)}
                placeholder="e.g. Dr. Marcus Green"
              />

              <Input
                label="Official University Email"
                id="org-advisor-email"
                type="email"
                variant="light"
                value={formData.advisorEmail}
                onChange={(e) => handleChange('advisorEmail', e.target.value)}
                placeholder="marcus.green@skillbridge.edu"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-surface-border">
            <Button
              type="submit"
              variant="primary"
              isLoading={createMutation.isPending || updateMutation.isPending}
            >
              {!orgData
                ? 'Create Organisation'
                : status === 'rejected'
                ? 'Save & Resubmit Application'
                : 'Save Organisation'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

export default OrganisationManager;

