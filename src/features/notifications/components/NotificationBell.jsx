import React, { useState, useEffect, useRef, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../../lib/api/client.js';
import { queryKeys } from '../../../lib/api/query.js';
import { AuthContext } from '../../auth/AuthContext.jsx';
import {
  Bell,
  Check,
  CheckCheck,
  Flame,
  Coins,
  Briefcase,
  Info,
  ArrowRight,
} from 'lucide-react';

export function NotificationBell() {
  const auth = useContext(AuthContext);
  const isAuthenticated = auth ? auth.status === 'authenticated' : true;
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef(null);
  const dropdownRef = useRef(null);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  // Tab visibility tracker: pause polling when tab is hidden
  const [isTabVisible, setIsTabVisible] = useState(() =>
    typeof document !== 'undefined' ? document.visibilityState === 'visible' : true
  );

  useEffect(() => {
    const handleVisibility = () => {
      setIsTabVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  // Poll unread count every 60 seconds while tab is visible and user is logged in
  const { data: unreadData } = useQuery({
    queryKey: queryKeys.notifications.unreadCount,
    queryFn: async () => {
      const res = await apiClient.get('/api/notifications/unread-count');
      return res?.data ?? res;
    },
    enabled: isAuthenticated,
    refetchInterval: isTabVisible && isAuthenticated ? 60000 : false,
    refetchOnWindowFocus: true,
    staleTime: 1000 * 60,
  });

  const unreadCount = Number(
    unreadData?.unreadCount ??
    unreadData?.count ??
    0
  );

  // Latest notifications for dropdown
  const { data: listData, isLoading: isLoadingList } = useQuery({
    queryKey: queryKeys.notifications.list({ page: 1, limit: 5 }),
    queryFn: async () => {
      const res = await apiClient.get('/api/notifications?page=1&limit=5');
      return res?.data ?? res;
    },
    enabled: isOpen,
    staleTime: 1000 * 15,
  });

  const notifications =
    listData?.items ||
    listData?.notifications ||
    (Array.isArray(listData) ? listData : []);

  // Mutations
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

  // Keyboard navigation & accessibility
  const handleToggle = () => {
    setIsOpen((prev) => !prev);
  };

  const handleClose = () => {
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!isOpen) return;

    // Focus first focusable item inside dropdown after opening
    const timer = setTimeout(() => {
      if (!dropdownRef.current) return;
      const focusable = dropdownRef.current.querySelectorAll(
        'button, [href], input, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length > 0) {
        focusable[0].focus();
      }
    }, 50);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
        return;
      }

      // Arrow navigation
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!dropdownRef.current) return;
        const focusable = Array.from(
          dropdownRef.current.querySelectorAll(
            'button:not([disabled]), [href]:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusable.length === 0) return;

        const currentIndex = focusable.indexOf(document.activeElement);
        if (e.key === 'ArrowDown') {
          const nextIndex = currentIndex < focusable.length - 1 ? currentIndex + 1 : 0;
          focusable[nextIndex]?.focus();
        } else {
          const prevIndex = currentIndex > 0 ? currentIndex - 1 : focusable.length - 1;
          focusable[prevIndex]?.focus();
        }
      }
    };

    const handleClickOutside = (e) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const getTypeIcon = (type) => {
    switch (type) {
      case 'reward':
        return <Coins className="h-4 w-4 text-amber" aria-hidden="true" />;
      case 'streak':
        return <Flame className="h-4 w-4 text-amber" aria-hidden="true" />;
      case 'task':
        return <Briefcase className="h-4 w-4 text-brand-text" aria-hidden="true" />;
      default:
        return <Info className="h-4 w-4 text-brand-text" aria-hidden="true" />;
    }
  };

  return (
    <div className="relative">
      {/* Trigger Button */}
      <button
        ref={triggerRef}
        type="button"
        data-testid="notification-bell-button"
        aria-label={`Notifications (${unreadCount} unread)`}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        onClick={handleToggle}
        className="relative rounded-full p-2 text-surface-muted transition-colors hover:bg-surface-mutedBg hover:text-surface-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
      >
        <Bell className="h-5 w-5" aria-hidden="true" />
      </button>

      {unreadCount > 0 && (
        <span
          aria-hidden="true"
          data-testid="notification-unread-badge"
          className="pointer-events-none absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white shadow-xs"
        >
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      )}

      {/* Dropdown Panel */}
      {isOpen && (
        <div
          ref={dropdownRef}
          role="menu"
          data-testid="notification-dropdown"
          aria-label="Recent notifications"
          className="animate-in fade-in-50 zoom-in-95 absolute right-0 mt-2 w-80 sm:w-96 rounded-card border border-surface-border bg-surface-card p-3 shadow-soft-lg z-50 text-xs"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-surface-border pb-2.5 px-1">
            <div className="flex items-center gap-1.5">
              <span className="font-display text-sm font-bold text-surface-heading">Notifications</span>
              {unreadCount > 0 && (
                <span className="rounded-chip border border-surface-border bg-brand-soft px-1.5 py-0.2 text-[10px] font-bold text-[#0B5C55] dark:text-teal-soft">
                  {unreadCount} new
                </span>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                role="menuitem"
                data-testid="mark-all-read-btn"
                onClick={() => markAllReadMutation.mutate()}
                disabled={markAllReadMutation.isPending}
                className="inline-flex items-center gap-1 font-semibold text-[#0B5C55] dark:text-teal-soft hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal p-1 rounded-sm"
              >
                <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mark all read</span>
              </button>
            )}
          </div>

          {/* List items */}
          <div className="my-2 max-h-72 overflow-y-auto space-y-1.5">
            {isLoadingList ? (
              <div className="space-y-2 p-2" data-testid="notification-loading">
                <div className="h-10 w-full animate-pulse rounded-md bg-surface-mutedBg" />
                <div className="h-10 w-full animate-pulse rounded-md bg-surface-mutedBg" />
              </div>
            ) : notifications.length > 0 ? (
              notifications.map((item) => (
                <div
                  key={item.id}
                  role="menuitem"
                  tabIndex={0}
                  className={`group relative flex items-start gap-2.5 rounded-md p-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal ${
                    item.read
                      ? 'bg-surface-card hover:bg-surface-mutedBg text-[#4B5563] dark:text-surface-muted'
                      : 'bg-brand-soft border border-surface-border hover:bg-teal-soft/30 text-surface-heading'
                  }`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && item.link) {
                      setIsOpen(false);
                      navigate(item.link);
                    }
                  }}
                >
                  <div className="mt-0.5 shrink-0">{getTypeIcon(item.type)}</div>

                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="flex items-center justify-between gap-1">
                      <p className={`font-semibold line-clamp-1 ${item.read ? 'text-[#4B5563] dark:text-surface-muted' : 'text-surface-heading'}`}>
                        {item.title}
                      </p>
                      {!item.read && (
                        <button
                          type="button"
                          data-testid="mark-read-button"
                          aria-label={`Mark "${item.title}" as read`}
                          onClick={(e) => {
                            e.stopPropagation();
                            markReadMutation.mutate(item.id);
                          }}
                          className="shrink-0 rounded-full p-0.5 text-brand-text hover:bg-teal-soft focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
                        >
                          <Check className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-[#4B5563] dark:text-surface-muted line-clamp-2 leading-tight">
                      {item.message}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-6 text-center text-xs text-[#4B5563] dark:text-surface-muted">
                No notifications right now.
              </div>
            )}
          </div>

          {/* Footer View All Link */}
          <div className="border-t border-surface-border pt-2 px-1 text-center">
            <Link
              to="/notifications"
              role="menuitem"
              onClick={() => setIsOpen(false)}
              className="inline-flex items-center gap-1 font-semibold text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal p-1"
            >
              <span>View all in Notification Centre</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
