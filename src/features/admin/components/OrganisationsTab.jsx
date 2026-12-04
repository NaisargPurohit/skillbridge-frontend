import React, { useState } from 'react';
import { useAdminOrganisations } from '../hooks/useAdminOrganisations.js';
import { ActionConfirmDialog } from './ActionConfirmDialog.jsx';
import { Dialog } from '../../../components/ui/Dialog.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Badge } from '../../../components/ui/Badge.jsx';
import { Skeleton } from '../../../components/ui/Skeleton.jsx';
import { EmptyState } from '../../../components/ui/EmptyState.jsx';
import { Building2, ExternalLink, CheckCircle2, RefreshCw } from 'lucide-react';

export function OrganisationsTab() {
  const {
    organisations,
    isLoading,
    isError,
    error,
    refetch,
    approveOrganisation,
    isApproving,
    rejectOrganisation,
    isRejecting,
  } = useAdminOrganisations('pending');

  const [selectedOrgForDetails, setSelectedOrgForDetails] = useState(null);
  const [rejectingOrg, setRejectingOrg] = useState(null);
  const [approvingOrg, setApprovingOrg] = useState(null);

  const handleApprove = async () => {
    if (!approvingOrg) return;
    const targetId = approvingOrg.id || approvingOrg._id;
    await approveOrganisation(targetId);
    setApprovingOrg(null);
  };

  const handleReject = async (reason) => {
    if (!rejectingOrg) return;
    const targetId = rejectingOrg.id || rejectingOrg._id;
    await rejectOrganisation({ id: targetId, reason });
    setRejectingOrg(null);
  };

  if (isLoading) {
    return (
      <div className="space-y-4" role="status" aria-label="Loading organisations">
        <Skeleton className="h-8 w-48" />
        <div className="space-y-3">
          <Skeleton className="h-16 w-full rounded-card" />
          <Skeleton className="h-16 w-full rounded-card" />
          <Skeleton className="h-16 w-full rounded-card" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="border-danger/20 bg-danger/5 rounded-card border p-6 text-center"
      >
        <p className="font-body text-sm font-medium text-danger dark:text-red-400">
          {error?.message || 'Failed to load organisations for verification.'}
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          leftIcon={<RefreshCw className="h-4 w-4" />}
          className="mt-4"
        >
          Try Again
        </Button>
      </div>
    );
  }

  if (organisations.length === 0) {
    return (
      <EmptyState
        icon={Building2}
        title="No pending organisations"
        description="All campus organisation verification requests have been reviewed."
        action={
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Refresh List
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-bold text-surface-heading">
            Organisations Awaiting Verification
          </h2>
          <p className="font-body text-xs text-surface-muted">
            Review departmental credentials, faculty advisors, and charters before granting task
            posting permissions.
          </p>
        </div>
        <Badge variant="warning" size="sm">
          {organisations.length} pending
        </Badge>
      </div>

      {/* Accessible Table Container */}
      <div className="w-full overflow-x-auto rounded-card border border-surface-border bg-surface-card shadow-soft">
        <table className="w-full text-left text-sm text-surface-heading">
          <caption className="sr-only">Organisations pending moderation verification</caption>
          <thead className="bg-surface-mutedBg border-b border-surface-border text-xs font-semibold uppercase tracking-wider text-surface-muted">
            <tr>
              <th scope="col" className="px-4 py-3 sm:px-6">
                Organisation
              </th>
              <th scope="col" className="px-4 py-3">
                Department &amp; Type
              </th>
              <th scope="col" className="px-4 py-3">
                Submitted By
              </th>
              <th scope="col" className="px-4 py-3">
                Date
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-surface-border/60 divide-y">
            {organisations.map((org) => {
              const formattedDate = org.submittedAt
                ? new Date(org.submittedAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : 'Recent';

              return (
                <tr key={org.id} className="hover:bg-surface-mutedBg transition-colors">
                  <td className="px-4 py-4 sm:px-6">
                    <div className="font-semibold text-surface-heading">{org.name}</div>
                    {org.website && (
                      <a
                        href={org.website}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center gap-1 text-xs text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
                      >
                        <span>Visit Website</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <div className="text-surface-heading">{org.department || 'Campus Department'}</div>
                    <span className="mt-0.5 inline-block text-xs text-surface-muted">
                      {org.category || 'Organisation'}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="font-medium text-surface-heading">{org.submittedBy}</div>
                    <div className="text-xs text-surface-muted">{org.submittedByEmail}</div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-xs text-surface-muted">
                    {formattedDate}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedOrgForDetails(org)}
                        aria-label={`View details for ${org.name}`}
                      >
                        Details
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => setApprovingOrg(org)}
                        aria-label={`Approve ${org.name}`}
                      >
                        Approve
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setRejectingOrg(org)}
                        aria-label={`Reject ${org.name}`}
                      >
                        Reject
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Organisation Details Dialog */}
      {selectedOrgForDetails && (
        <Dialog
          isOpen={Boolean(selectedOrgForDetails)}
          onClose={() => setSelectedOrgForDetails(null)}
          title={selectedOrgForDetails.name}
          description="Organisation registration details and verification summary."
          size="lg"
        >
          <div className="space-y-4 font-body text-sm text-surface-heading">
            <div className="bg-surface-mutedBg grid grid-cols-1 gap-4 rounded-lg border border-surface-border p-4 sm:grid-cols-2">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
                  Department
                </span>
                <p className="mt-0.5 font-medium">{selectedOrgForDetails.department}</p>
              </div>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
                  Category
                </span>
                <p className="mt-0.5 font-medium">{selectedOrgForDetails.category}</p>
              </div>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
                  Faculty / Submitter
                </span>
                <p className="mt-0.5 font-medium">{selectedOrgForDetails.submittedBy}</p>
                <p className="text-xs text-surface-muted">
                  {selectedOrgForDetails.submittedByEmail}
                </p>
              </div>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
                  Website
                </span>
                <p className="mt-0.5 font-medium">
                  {selectedOrgForDetails.website ? (
                    <a
                      href={selectedOrgForDetails.website}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1 text-brand-text hover:underline"
                    >
                      {selectedOrgForDetails.website}
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ) : (
                    'Not provided'
                  )}
                </p>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-surface-heading">Description &amp; Work Scope</h3>
              <p className="mt-1 leading-relaxed text-[#4B5563] dark:text-surface-muted">
                {selectedOrgForDetails.description || 'No description provided.'}
              </p>
            </div>

            <div className="flex flex-col-reverse justify-end gap-2 border-t border-surface-border pt-4 sm:flex-row">
              <Button variant="outline" onClick={() => setSelectedOrgForDetails(null)}>
                Close
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  const org = selectedOrgForDetails;
                  setSelectedOrgForDetails(null);
                  setRejectingOrg(org);
                }}
              >
                Reject
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  const org = selectedOrgForDetails;
                  setSelectedOrgForDetails(null);
                  setApprovingOrg(org);
                }}
              >
                Approve
              </Button>
            </div>
          </div>
        </Dialog>
      )}

      {/* Approve Confirmation Dialog */}
      {approvingOrg && (
        <Dialog
          isOpen={Boolean(approvingOrg)}
          onClose={isApproving ? () => {} : () => setApprovingOrg(null)}
          title={`Approve ${approvingOrg.name}?`}
          description="Grant this organisation verified status to publish campus tasks and review student deliverables."
          size="md"
        >
          <div className="space-y-4">
            <div className="border-surface-border bg-teal/5 flex items-start gap-3 rounded-lg border p-3 text-sm text-brand-text">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <p className="font-body text-xs text-surface-heading">
                Verified organisations can create tasks, stake compensation, and award verified
                SkillCoins (no cash value) to student Impact Passports.
              </p>
            </div>

            <div className="flex flex-col-reverse justify-end gap-2 pt-2 sm:flex-row">
              <Button
                variant="outline"
                onClick={() => setApprovingOrg(null)}
                disabled={isApproving}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleApprove}
                isLoading={isApproving}
                className="w-full sm:w-auto"
              >
                Confirm Approval
              </Button>
            </div>
          </div>
        </Dialog>
      )}

      {/* Reject Confirmation Dialog (Destructive, reason required) */}
      <ActionConfirmDialog
        isOpen={Boolean(rejectingOrg)}
        onClose={() => setRejectingOrg(null)}
        onConfirm={handleReject}
        title={`Reject ${rejectingOrg?.name || 'Organisation'}?`}
        description="Specify why this organisation does not meet verification requirements. This reason will be logged and communicated to the applicant."
        inputLabel="Rejection Reason"
        inputPlaceholder="e.g. Missing required faculty advisor endorsement on departmental charter..."
        confirmLabel="Reject Organisation"
        confirmVariant="danger"
        isDestructive={true}
        isLoading={isRejecting}
        fieldName="reason"
      />
    </div>
  );
}
