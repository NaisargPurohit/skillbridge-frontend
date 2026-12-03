import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../lib/api/client.js';
import { queryKeys } from '../lib/api/query.js';
import { Button } from '../components/ui/Button.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import {
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Flame,
  Coins,
  Briefcase,
  Info,
  ExternalLink,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';

export function NotificationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, parseInt(searchParams.get('page'), 10) || 1);
  const limit = 5;

  const queryClient = useQueryClient();

  const {
    data: responseData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.notifications.list({ page, limit }),
    queryFn: async () => {
      const res = await apiClient.get(`/api/notifications?page=${page}&limit=${limit}`);
      return res?.data ?? res;
    },
    staleTime: 1000 * 30,
  });

  const { data: unreadData } = useQuery({
    queryKey: queryKeys.notifications.unreadCount,
    queryFn: async () => {
      const res = await apiClient.get('/api/notifications/unread-count');
      return res?.data ?? res;
    },
    staleTime: 1000 * 30,
  });

  const notifications =
    responseData?.items ||
    responseData?.notifications ||
    (Array.isArray(responseData) ? responseData : []);
  const totalPages = responseData?.totalPages || 1;
  const unreadCount = Number(
    unreadData?.unreadCount ??
    unreadData?.count ??
    responseData?.unreadCount ??
    0
  );

  const markReadMutation = useMutation({
    mutationFn: async (id) => {
      const res = await apiClient.patch(`/api/notifications/${id}/read`);
      return res?.data ?? res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(queryKeys.notifications.unreadCount);
      queryClient.invalidateQueries(['notifications']);
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      const res = await apiClient.post('/api/notifications/read-all');
      return res?.data ?? res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(queryKeys.notifications.unreadCount);
      queryClient.invalidateQueries(['notifications']);
    },
  });

  const handlePageChange = (newPage) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(newPage));
    setSearchParams(next);
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'reward':
        return <Coins className="h-5 w-5 text-amber" aria-hidden="true" />;
      case 'streak':
        return <Flame className="h-5 w-5 text-amber" aria-hidden="true" />;
      case 'task':
        return <Briefcase className="h-5 w-5 text-brand-text" aria-hidden="true" />;
      default:
        return <Info className="h-5 w-5 text-brand-text" aria-hidden="true" />;
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6" data-testid="notifications-page">
      {/* Header with single H1 and Mark All Read */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-surface-border pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-bold tracking-tight text-surface-heading sm:text-3xl">
              Notification Centre
            </h1>
            {unreadCount > 0 && (
              <Badge variant="teal" size="sm">
                {unreadCount} unread
              </Badge>
            )}
          </div>
          <p className="mt-1 font-body text-sm text-[#4B5563] dark:text-surface-muted">
            Platform updates, task status changes, streak milestones, and mutual reviews.
          </p>
        </div>

        {unreadCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            data-testid="page-mark-all-read-btn"
            onClick={() => markAllReadMutation.mutate()}
            disabled={markAllReadMutation.isPending}
            leftIcon={<CheckCheck className="h-4 w-4" />}
          >
            Mark All as Read
          </Button>
        )}
      </div>

      {isError && (
        <div
          role="alert"
          className="rounded-card border border-danger/30 bg-danger/10 p-4 text-sm text-danger dark:text-red-400 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{error?.message || 'Failed to load notifications.'}</span>
          </div>
          <Button variant="outline" size="sm" onClick={() => refetch()} leftIcon={<RotateCcw className="h-3.5 w-3.5" />}>
            Retry
          </Button>
        </div>
      )}

      {/* Notifications List */}
      <div className="rounded-card border border-surface-border bg-surface-card p-4 sm:p-6 shadow-soft space-y-3">
        {isLoading ? (
          <div className="space-y-3" data-testid="notifications-loading">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-20 w-full rounded-md" />
            ))}
          </div>
        ) : notifications.length > 0 ? (
          <div className="space-y-3" data-testid="notifications-list">
            {notifications.map((item) => (
              <div
                key={item.id}
                className={`flex flex-col gap-3 rounded-card border p-4 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                  item.read
                    ? 'border-surface-border bg-surface-card hover:bg-surface-mutedBg'
                    : 'border-surface-border bg-brand-soft hover:bg-teal-soft/25'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="mt-0.5 rounded-chip border border-surface-border bg-surface-card p-2 shrink-0 shadow-xs">
                    {getTypeIcon(item.type)}
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-bold text-surface-heading">{item.title}</h2>
                      {!item.read && (
                        <span className="rounded-chip bg-teal px-2 py-0.2 text-[10px] font-bold text-white uppercase tracking-wider">
                          New
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#4B5563] dark:text-surface-muted leading-relaxed">{item.message}</p>
                    <p className="text-[11px] text-[#4B5563] dark:text-surface-muted">
                      {new Date(item.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  {item.link && (
                    <Link to={item.link}>
                      <Button variant="ghost" size="sm" rightIcon={<ExternalLink className="h-3.5 w-3.5" />}>
                        View
                      </Button>
                    </Link>
                  )}
                  {!item.read && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => markReadMutation.mutate(item.id)}
                      disabled={markReadMutation.isPending}
                      leftIcon={<Check className="h-3.5 w-3.5" />}
                    >
                      Mark Read
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No Notifications"
            description="You have no notifications yet. When organisations respond or tasks update, they'll appear here."
          />
        )}

        {/* Pagination Controls */}
        {!isLoading && notifications.length > 0 && (
          <div
            data-testid="notifications-pagination"
            className="flex items-center justify-between border-t border-surface-border pt-4 text-xs font-medium text-[#4B5563] dark:text-surface-muted"
          >
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => handlePageChange(page - 1)}
              leftIcon={<ChevronLeft className="h-4 w-4" />}
            >
              Previous
            </Button>
            <span>
              Page <strong className="text-surface-heading">{page}</strong> of <strong className="text-surface-heading">{totalPages}</strong>
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => handlePageChange(page + 1)}
              rightIcon={<ChevronRight className="h-4 w-4" />}
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default NotificationsPage;
