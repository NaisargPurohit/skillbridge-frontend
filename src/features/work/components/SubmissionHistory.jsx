import React from 'react';
import PropTypes from 'prop-types';
import { Badge } from '../../../components/ui/Badge.jsx';
import {
  Clock,
  ExternalLink,
  MessageSquare,
  FileText,
} from 'lucide-react';

export function SubmissionHistory({
  submissions = [],
  revisionsUsed = 0,
  revisionLimit = 2,
}) {
  return (
    <div
      data-testid="submission-history"
      className="rounded-card border border-surface-border bg-surface-card p-6 shadow-soft space-y-6"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-surface-border pb-4">
        <div>
          <h2 className="font-display text-lg font-bold text-surface-heading">
            Submission History
          </h2>
          <p className="mt-0.5 text-xs text-[#4B5563] dark:text-surface-muted">
            Track delivery iterations, student notes, and requester feedback.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            data-testid="revisions-count-badge"
            className="rounded-chip border border-surface-border bg-brand-soft px-2.5 py-1 text-xs font-bold text-[#0B5C55] dark:text-teal-soft"
          >
            {revisionsUsed} of {revisionLimit} revisions used
          </span>
        </div>
      </div>

      {submissions.length === 0 ? (
        <div
          data-testid="submissions-empty"
          className="rounded-card border border-dashed border-surface-border bg-surface-mutedBg p-8 text-center"
        >
          <FileText className="mx-auto h-8 w-8 text-[#4B5563] dark:text-surface-muted" aria-hidden="true" />
          <h3 className="mt-2 text-sm font-bold text-surface-heading">No Submissions Yet</h3>
          <p className="mt-1 text-xs text-[#4B5563] dark:text-surface-muted">
            When you complete the deliverable, submit your links and notes using the form below.
          </p>
        </div>
      ) : (
        <div className="space-y-4" data-testid="submissions-list">
          {submissions.map((sub, index) => {
            const isLatest = index === submissions.length - 1;
            const isRevisionRequested = sub.status === 'revision_requested';
            const isAccepted = sub.status === 'accepted';

            return (
              <div
                key={sub.id || index}
                data-testid={`submission-item-${index}`}
                className={`rounded-card border p-4 sm:p-5 space-y-3 transition-colors ${
                  isLatest
                    ? 'border-teal/30 bg-brand-soft'
                    : 'border-surface-border bg-surface-mutedBg'
                }`}
              >
                {/* Header: iteration and badge */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-surface-border pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-bold text-surface-heading">
                      Iteration #{index + 1}
                    </span>
                    {isLatest && (
                      <span className="rounded-chip bg-teal px-2 py-0.2 text-[10px] font-bold text-white uppercase tracking-wider">
                        Latest
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <span className="flex items-center gap-1 text-[#4B5563] dark:text-surface-muted">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {sub.submittedAt
                          ? new Date(sub.submittedAt).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              hour: 'numeric',
                              minute: '2-digit',
                            })
                          : 'Recently'}
                      </span>
                    </span>
                    {isAccepted ? (
                      <Badge variant="teal" size="sm">
                        Accepted
                      </Badge>
                    ) : isRevisionRequested ? (
                      <Badge variant="amber" size="sm">
                        Revision Requested
                      </Badge>
                    ) : (
                      <Badge variant="neutral" size="sm">
                        Under Review
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Student Note */}
                {sub.note && (
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#4B5563] dark:text-surface-muted">
                      Student Note
                    </span>
                    <p className="text-xs text-surface-heading leading-relaxed whitespace-pre-wrap">
                      {sub.note}
                    </p>
                  </div>
                )}

                {/* Submitted Deliverable Links */}
                {sub.links && sub.links.length > 0 && (
                  <div className="space-y-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#4B5563] dark:text-surface-muted">
                      Deliverable Links
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {sub.links.map((link, lIdx) => (
                        <a
                          key={lIdx}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-chip border border-surface-border bg-surface-card px-2.5 py-1 text-xs font-semibold text-brand-text hover:bg-teal-soft/30 hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
                        >
                          <span>{link.label || 'Deliverable Link'}</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Requester Feedback / Revision Comments */}
                {sub.requesterComment && (
                  <div
                    data-testid="requester-comment"
                    className="mt-3 rounded-card border border-amber/30 bg-amber/10 p-3.5 space-y-1 text-xs"
                  >
                    <div className="flex items-center gap-1.5 font-bold text-[#92400E] dark:text-[#FCD34D]">
                      <MessageSquare className="h-4 w-4" aria-hidden="true" />
                      <span>Requester Feedback & Comments</span>
                    </div>
                    <p className="text-surface-heading leading-relaxed whitespace-pre-wrap">
                      {sub.requesterComment}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

SubmissionHistory.propTypes = {
  submissions: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string,
      submittedAt: PropTypes.string,
      note: PropTypes.string,
      links: PropTypes.arrayOf(
        PropTypes.shape({
          label: PropTypes.string,
          url: PropTypes.string,
        })
      ),
      status: PropTypes.string,
      requesterComment: PropTypes.string,
    })
  ),
  revisionsUsed: PropTypes.number,
  revisionLimit: PropTypes.number,
};
