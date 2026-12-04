import React, { useState } from 'react';
import { useAdminReports } from '../hooks/useAdminReports.js';
import { ActionConfirmDialog } from './ActionConfirmDialog.jsx';
import { Dialog } from '../../../components/ui/Dialog.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Badge } from '../../../components/ui/Badge.jsx';
import { Select } from '../../../components/ui/Select.jsx';
import { Skeleton } from '../../../components/ui/Skeleton.jsx';
import { EmptyState } from '../../../components/ui/EmptyState.jsx';
import { AlertTriangle, UserX, FileX, Eye, RefreshCw, Flag } from 'lucide-react';

export function ReportsTab() {
  const [statusFilter, setStatusFilter] = useState('all');
  const { reports, isLoading, isError, error, refetch, takeReportAction, isTakingAction } =
    useAdminReports(statusFilter);

  const [activeReport, setActiveReport] = useState(null);
  const [activeActionConfig, setActiveActionConfig] = useState(null);

  const handleOpenAction = (report, actionType) => {
    const configMap = {
      dismiss: {
        action: 'dismiss',
        title: `Dismiss Report #${report.id}?`,
        description: 'Close this report without disciplinary action against the reported party.',
        confirmLabel: 'Dismiss Report',
        isDestructive: false,
        confirmVariant: 'outline',
      },
      warn: {
        action: 'warn',
        title: `Issue Official Warning to ${report.reportedUser?.name || report.targetType || 'User'}?`,
        description: 'Sends an official campus honor code conduct warning to this user account.',
        confirmLabel: 'Issue Warning',
        isDestructive: false,
        confirmVariant: 'primary',
      },
      remove_content: {
        action: 'remove_content',
        title: `Remove Reported Content?`,
        description: 'Permanently remove the offending task or review from platform visibility.',
        confirmLabel: 'Remove Content',
        isDestructive: true,
        confirmVariant: 'danger',
      },
      suspend_user: {
        action: 'suspend_user',
        title: `Suspend Account for ${report.reportedUser?.name || report.targetType || 'User'}?`,
        description:
          'Revoke platform access and deactivate account pending formal campus conduct review.',
        confirmLabel: 'Suspend User',
        isDestructive: true,
        confirmVariant: 'danger',
      },
    };

    setActiveActionConfig({
      report,
      ...configMap[actionType],
    });
  };

  const handleExecuteAction = async (note) => {
    if (!activeActionConfig) return;
    const { report, action } = activeActionConfig;
    await takeReportAction({ id: report.id, action, note });
    setActiveActionConfig(null);
    setActiveReport(null);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return <Badge variant="warning">Pending</Badge>;
      case 'resolved':
        return <Badge variant="leaf">Resolved</Badge>;
      case 'dismissed':
        return <Badge variant="muted">Dismissed</Badge>;
      default:
        return <Badge variant="muted">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-bold text-surface-heading">Moderation Reports</h2>
          <p className="font-body text-xs text-surface-muted">
            Reports filed by students and organisations regarding platform conduct and task
            integrity.
          </p>
        </div>

        <div className="w-full sm:w-48">
          <Select
            id="report-status-filter"
            label="Filter status"
            variant="light"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Reports' },
              { value: 'pending', label: 'Pending Review' },
              { value: 'resolved', label: 'Resolved' },
              { value: 'dismissed', label: 'Dismissed' },
            ]}
          />
        </div>
      </div>

      {isLoading && (
        <div className="space-y-4" role="status" aria-label="Loading reports">
          <div className="space-y-3">
            <Skeleton className="h-16 w-full rounded-card" />
            <Skeleton className="h-16 w-full rounded-card" />
            <Skeleton className="h-16 w-full rounded-card" />
          </div>
        </div>
      )}

      {isError && (
        <div
          role="alert"
          className="border-danger/20 bg-danger/5 rounded-card border p-6 text-center"
        >
          <p className="font-body text-sm font-medium text-danger dark:text-red-400">
            {error?.message || 'Failed to load moderation reports.'}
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
      )}

      {!isLoading && !isError && reports.length === 0 && (
        <EmptyState
          icon={Flag}
          title="No reports found"
          description={
            statusFilter === 'all'
              ? 'No moderation reports currently exist.'
              : `No reports match the status "${statusFilter}".`
          }
          action={
            <Button variant="outline" size="sm" onClick={() => setStatusFilter('all')}>
              Show All Reports
            </Button>
          }
        />
      )}

      {!isLoading && !isError && reports.length > 0 && (
        <div className="w-full overflow-x-auto rounded-card border border-surface-border bg-surface-card shadow-soft">
          <table className="w-full text-left text-sm text-surface-heading">
            <caption className="sr-only">Platform moderation reports</caption>
            <thead className="bg-surface-mutedBg border-b border-surface-border text-xs font-semibold uppercase tracking-wider text-surface-muted">
              <tr>
                <th scope="col" className="px-4 py-3 sm:px-6">
                  Type &amp; Target
                </th>
                <th scope="col" className="px-4 py-3">
                  Reported Party
                </th>
                <th scope="col" className="px-4 py-3">
                  Reason
                </th>
                <th scope="col" className="px-4 py-3">
                  Status
                </th>
                <th scope="col" className="px-4 py-3">
                  Filed
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-surface-border/60 divide-y">
              {reports.map((report) => {
                const formattedDate = report.createdAt
                  ? new Date(report.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })
                  : 'Recent';

                const reportKey = report.id || report._id;
                const displayTitle = report.targetTitle || report.details || `${report.targetType || 'item'} (${String(report.targetId || '').slice(-6)})`;
                const reportedName = report.reportedUser?.name || report.targetUser?.name || (report.targetType ? `${report.targetType} target` : 'Unknown');
                const reportedEmail = report.reportedUser?.email || report.targetUser?.email || '';

                return (
                  <tr key={reportKey} className="hover:bg-surface-mutedBg transition-colors">
                    <td className="px-4 py-4 sm:px-6">
                      <div className="font-semibold text-surface-heading">{displayTitle}</div>
                      <span className="inline-block text-xs uppercase tracking-wider text-surface-muted">
                        Target: {report.targetType}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="font-medium text-surface-heading">{reportedName}</div>
                      {reportedEmail && <div className="text-xs text-surface-muted">{reportedEmail}</div>}
                    </td>
                    <td className="px-4 py-4">
                      <span className="font-medium text-[#4B5563] dark:text-surface-muted">{report.reason}</span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">{getStatusBadge(report.status)}</td>
                    <td className="whitespace-nowrap px-4 py-4 text-xs text-surface-muted">
                      {formattedDate}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setActiveReport(report)}
                        leftIcon={<Eye className="h-3.5 w-3.5" />}
                        aria-label={`Open report for ${displayTitle}`}
                      >
                        Review
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Detailed Report Inspection Modal */}
      {activeReport && (
        <Dialog
          isOpen={Boolean(activeReport)}
          onClose={() => setActiveReport(null)}
          title={`Report: ${activeReport.targetTitle || activeReport.targetType || 'Item'}`}
          description={`Filed regarding ${activeReport.targetType} on ${new Date(activeReport.createdAt).toLocaleDateString()}`}
          size="lg"
        >
          <div className="space-y-4 font-body text-sm text-surface-heading">
            <div className="bg-surface-mutedBg grid grid-cols-1 gap-4 rounded-lg border border-surface-border p-4 sm:grid-cols-2">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
                  Reported User
                </span>
                <p className="mt-0.5 font-medium">{activeReport.reportedUser?.name || activeReport.targetType || 'Unknown'}</p>
                <p className="text-xs text-surface-muted">{activeReport.reportedUser?.email || ''}</p>
              </div>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
                  Filing Reporter
                </span>
                <p className="mt-0.5 font-medium">{activeReport.reporterUser?.name || activeReport.reporterId?.name || 'Campus User'}</p>
                <p className="text-xs text-surface-muted">{activeReport.reporterUser?.email || activeReport.reporterId?.email || ''}</p>
              </div>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
                  Category / Reason
                </span>
                <p className="mt-0.5 font-medium text-danger dark:text-red-400">{activeReport.reason}</p>
              </div>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
                  Current Status
                </span>
                <div className="mt-1">{getStatusBadge(activeReport.status)}</div>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-surface-heading">Incident Description &amp; Evidence</h3>
              <div className="mt-1.5 rounded-md border border-surface-border bg-surface-card p-3 leading-relaxed text-[#1F2937]">
                {activeReport.details}
              </div>
            </div>

            {activeReport.resolutionNote && (
              <div className="border-surface-border bg-teal/5 rounded-md border p-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-brand-text">
                  Resolution Note (Action: {activeReport.actionTaken})
                </span>
                <p className="mt-1 text-xs text-surface-heading">{activeReport.resolutionNote}</p>
              </div>
            )}

            {/* Moderation Actions */}
            <div className="border-t border-surface-border pt-4">
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-surface-muted">
                Moderator Decisions
              </h4>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleOpenAction(activeReport, 'dismiss')}
                >
                  Dismiss Report
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleOpenAction(activeReport, 'warn')}
                  leftIcon={<AlertTriangle className="h-3.5 w-3.5 text-amber" />}
                >
                  Warn User
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleOpenAction(activeReport, 'remove_content')}
                  leftIcon={<FileX className="h-3.5 w-3.5" />}
                >
                  Remove Content
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleOpenAction(activeReport, 'suspend_user')}
                  leftIcon={<UserX className="h-3.5 w-3.5" />}
                >
                  Suspend User
                </Button>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button variant="ghost" onClick={() => setActiveReport(null)}>
                Close
              </Button>
            </div>
          </div>
        </Dialog>
      )}

      {/* Confirmation Dialog for All Moderator Actions */}
      {activeActionConfig && (
        <ActionConfirmDialog
          isOpen={Boolean(activeActionConfig)}
          onClose={() => setActiveActionConfig(null)}
          onConfirm={handleExecuteAction}
          title={activeActionConfig.title}
          description={activeActionConfig.description}
          inputLabel="Action Note"
          inputPlaceholder="Explain the decision and policy rationale for audit logs..."
          confirmLabel={activeActionConfig.confirmLabel}
          confirmVariant={activeActionConfig.confirmVariant}
          isDestructive={activeActionConfig.isDestructive}
          isLoading={isTakingAction}
          fieldName="note"
        />
      )}
    </div>
  );
}
