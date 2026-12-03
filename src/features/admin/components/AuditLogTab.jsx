import React, { useState } from 'react';
import { useAdminAuditLog } from '../hooks/useAdminAuditLog.js';
import { Dialog } from '../../../components/ui/Dialog.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Badge } from '../../../components/ui/Badge.jsx';
import { Skeleton } from '../../../components/ui/Skeleton.jsx';
import { EmptyState } from '../../../components/ui/EmptyState.jsx';
import { FileText, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';

export function AuditLogTab() {
  const [page, setPage] = useState(1);
  const limit = 10;
  const { logs, pagination, isLoading, isError, error, refetch } = useAdminAuditLog(page, limit);
  const [selectedEntry, setSelectedEntry] = useState(null);

  const getActionBadge = (action) => {
    switch (action) {
      case 'APPROVED_ORGANIZATION':
        return <Badge variant="teal">Approved Org</Badge>;
      case 'REJECTED_ORGANIZATION':
        return <Badge variant="danger">Rejected Org</Badge>;
      case 'REMOVE_CONTENT':
        return <Badge variant="danger">Removed Content</Badge>;
      case 'SUSPEND_USER':
        return <Badge variant="danger">Suspended User</Badge>;
      case 'WARN':
        return <Badge variant="warning">Warned User</Badge>;
      case 'DISMISS':
        return <Badge variant="muted">Dismissed Report</Badge>;
      default:
        return <Badge variant="muted">{action}</Badge>;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-bold text-surface-heading">Administrative Audit Trail</h2>
          <p className="font-body text-xs text-surface-muted">
            Immutable log of all moderation interventions, organisation verifications, and platform
            governance actions.
          </p>
        </div>
        <div className="text-xs text-surface-muted">
          Total actions logged: <span className="font-semibold text-surface-heading">{pagination.total}</span>
        </div>
      </div>

      {isLoading && (
        <div className="space-y-3" role="status" aria-label="Loading audit logs">
          <Skeleton className="h-12 w-full rounded-card" />
          <Skeleton className="h-12 w-full rounded-card" />
          <Skeleton className="h-12 w-full rounded-card" />
          <Skeleton className="h-12 w-full rounded-card" />
        </div>
      )}

      {isError && (
        <div
          role="alert"
          className="border-danger/20 bg-danger/5 rounded-card border p-6 text-center"
        >
          <p className="font-body text-sm font-medium text-danger dark:text-red-400">
            {error?.message || 'Failed to load audit logs.'}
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

      {!isLoading && !isError && logs.length === 0 && (
        <EmptyState
          icon={FileText}
          title="No audit log entries"
          description="Platform actions will appear here once moderation events are recorded."
        />
      )}

      {!isLoading && !isError && logs.length > 0 && (
        <>
          <div className="w-full overflow-x-auto rounded-card border border-surface-border bg-surface-card shadow-soft">
            <table className="w-full text-left text-sm text-surface-heading">
              <caption className="sr-only">
                Platform moderation and administrative audit log
              </caption>
              <thead className="bg-surface-mutedBg border-b border-surface-border text-xs font-semibold uppercase tracking-wider text-surface-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 sm:px-6">
                    Timestamp
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Action
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Target
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Moderator
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Details
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    View
                  </th>
                </tr>
              </thead>
              <tbody className="divide-surface-border/60 divide-y">
                {logs.map((entry) => {
                  const formattedTime = new Date(entry.timestamp).toLocaleString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  });

                  return (
                    <tr key={entry.id} className="hover:bg-surface-mutedBg transition-colors">
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-surface-muted sm:px-6">
                        {formattedTime}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        {getActionBadge(entry.action)}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-surface-heading">
                          {entry.targetName || entry.targetId}
                        </div>
                        <div className="text-xs uppercase tracking-wider text-surface-muted">
                          {entry.targetType}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <div className="font-medium text-surface-heading">{entry.actorName}</div>
                        <div className="text-xs text-surface-muted">{entry.actorEmail}</div>
                      </td>
                      <td className="max-w-xs truncate px-4 py-3.5 text-xs text-[#4B5563] dark:text-surface-muted">
                        {entry.details}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedEntry(entry)}
                          aria-label={`View audit entry for ${entry.targetName || entry.id}`}
                        >
                          Inspect
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Accessible Pagination Navigation */}
          <nav
            aria-label="Audit log pagination"
            className="border-surface-border/60 flex flex-col items-center justify-between gap-3 border-t pt-3 sm:flex-row"
          >
            <p className="text-xs text-surface-muted">
              Showing page <span className="font-semibold text-surface-heading">{pagination.page}</span> of{' '}
              <span className="font-semibold text-surface-heading">{pagination.totalPages}</span> (
              {pagination.total} entries)
            </p>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={pagination.page <= 1}
                leftIcon={<ChevronLeft className="h-4 w-4" />}
                aria-label="Go to previous audit log page"
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(p + 1, pagination.totalPages))}
                disabled={pagination.page >= pagination.totalPages}
                rightIcon={<ChevronRight className="h-4 w-4" />}
                aria-label="Go to next audit log page"
              >
                Next
              </Button>
            </div>
          </nav>
        </>
      )}

      {/* Entry Inspection Dialog */}
      {selectedEntry && (
        <Dialog
          isOpen={Boolean(selectedEntry)}
          onClose={() => setSelectedEntry(null)}
          title={`Audit Record #${selectedEntry.id}`}
          description="Detailed metadata for recorded platform action."
          size="md"
        >
          <div className="space-y-4 font-body text-sm text-surface-heading">
            <div className="bg-surface-mutedBg space-y-2 rounded-lg border border-surface-border p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
                  Action
                </span>
                {getActionBadge(selectedEntry.action)}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
                  Timestamp
                </span>
                <span className="text-xs">{new Date(selectedEntry.timestamp).toISOString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
                  Moderator
                </span>
                <span className="text-xs font-medium">
                  {selectedEntry.actorName} ({selectedEntry.actorEmail})
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
                  Target
                </span>
                <span className="text-xs font-medium">
                  {selectedEntry.targetType}: {selectedEntry.targetName || selectedEntry.targetId}
                </span>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-surface-heading">Action Rationale &amp; Description</h3>
              <p className="mt-1 rounded-md border border-surface-border bg-surface-card p-3 text-xs leading-relaxed text-[#1F2937]">
                {selectedEntry.details}
              </p>
            </div>

            <div className="flex justify-end pt-2">
              <Button variant="outline" onClick={() => setSelectedEntry(null)}>
                Close
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
}
