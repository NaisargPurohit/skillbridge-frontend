import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { premiumApi } from '../features/premium/api/premiumApi.js';
import { queryKeys } from '../lib/api/query.js';
import { useAuth } from '../features/auth/useAuth.js';
import { PremiumLockOverlay } from '../features/premium/components/PremiumLockOverlay.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import { ECONOMY } from '../config/economy.js';
import { API_EVENTS } from '../lib/api/client.js';
import {
  Bookmark,
  Bell,
  Search,
  Trash2,
  Plus,
  ArrowLeft,
  Sparkles,
  RefreshCw,
} from 'lucide-react';

export function SavedSearchesPage() {
  const { user } = useAuth();
  const isPremium = Boolean(user?.isPremium);
  const queryClient = useQueryClient();
  const toast = useToast();
  const navigate = useNavigate();

  const [newName, setNewName] = useState('');
  const [newQuery, setNewQuery] = useState('');
  const [newAlerts, setNewAlerts] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const { data: savedSearches = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.premium.savedSearches,
    queryFn: async () => {
      const res = await premiumApi.getSavedSearches();
      return Array.isArray(res) ? res : res?.data || [];
    },
    staleTime: 1000 * 60 * 2,
  });

  const createMutation = useMutation({
    mutationFn: async (payload) => {
      return premiumApi.createSavedSearch(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.premium.savedSearches });
      toast.success('Saved search created successfully!', 'Search Saved');
      setNewName('');
      setNewQuery('');
      setNewAlerts(false);
      setIsCreating(false);
    },
    onError: (err) => {
      if (err?.code !== 'PREMIUM_REQUIRED') {
        toast.error(err?.message || 'Failed to save search.');
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      return premiumApi.deleteSavedSearch(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.premium.savedSearches });
      toast.success('Saved search deleted.');
    },
  });

  const handleUnlock = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent(API_EVENTS.PREMIUM_REQUIRED, {
          detail: { feature: 'Unlimited Saved Searches & Instant Alerts' },
        })
      );
    }
  };

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    if (!newName.trim() || !newQuery.trim()) {
      toast.error('Please enter a search name and search query.');
      return;
    }

    if (!isPremium && savedSearches.length >= 1) {
      handleUnlock();
      return;
    }

    createMutation.mutate({
      name: newName.trim(),
      query: newQuery.trim(),
      alerts: newAlerts,
    });
  };

  const handleRunSearch = (query) => {
    navigate(`/tasks?q=${encodeURIComponent(query)}`);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-3 py-4 sm:px-6 sm:py-6">
      {/* Top Breadcrumb */}
      <div>
        <Link
          to="/tasks"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to task discovery</span>
        </Link>
      </div>

      {/* Header with single visible h1 */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-surface-heading sm:text-3xl">
            Saved Searches &amp; Opportunity Alerts
          </h1>
          <p className="font-body text-xs text-surface-muted sm:text-sm">
            Save complex filter configurations and get notified when matching campus micro-tasks
            are published.
          </p>
        </div>

        <div>
          {isPremium ? (
            <Badge variant="teal" size="lg">
              <Sparkles className="mr-1 h-3.5 w-3.5 text-brand-text" />
              Unlimited Searches
            </Badge>
          ) : (
            <Badge variant="warning" size="lg">
              Free: 1 Saved Search
            </Badge>
          )}
        </div>
      </div>

      {/* Create New Search Card */}
      <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft space-y-4">
        <div className="flex items-center justify-between border-b border-surface-border/60 pb-2.5">
          <h2 className="font-display text-sm font-bold text-surface-heading">Save New Task Filter</h2>
          {!isCreating && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsCreating(true)}
              leftIcon={<Plus className="h-4 w-4" />}
            >
              Add Search
            </Button>
          )}
        </div>

        {isCreating && (
          <form onSubmit={handleCreateSubmit} className="space-y-4 pt-1">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                id="search-name-input"
                label="Search Label / Name"
                variant="light"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. React & Sustainability Tasks"
                required
              />
              <Input
                id="search-query-input"
                label="Keywords or Filter Query"
                variant="light"
                value={newQuery}
                onChange={(e) => setNewQuery(e.target.value)}
                placeholder="e.g. react figma"
                required
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-surface-heading">
                <input
                  type="checkbox"
                  checked={newAlerts}
                  onChange={(e) => {
                    if (!isPremium && e.target.checked) {
                      handleUnlock();
                      return;
                    }
                    setNewAlerts(e.target.checked);
                  }}
                  className="h-4 w-4 rounded border-surface-border text-brand-text focus:ring-teal"
                />
                <span>Enable instant notifications when matching tasks drop (Premium)</span>
              </label>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsCreating(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  isLoading={createMutation.isPending}
                >
                  Save Search
                </Button>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* Saved Searches List */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold text-surface-heading">Active Saved Searches</h2>

        {isLoading ? (
          <div className="space-y-3" role="status" aria-label="Loading saved searches...">
            <Skeleton className="h-20 w-full rounded-card" />
            <Skeleton className="h-20 w-full rounded-card" />
          </div>
        ) : isError ? (
          <div
            role="alert"
            className="border-danger/25 bg-danger/5 rounded-card border p-6 text-center"
          >
            <p className="font-body text-sm font-medium text-danger dark:text-red-400">
              {error?.message || 'Failed to load saved searches.'}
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
        ) : savedSearches.length === 0 ? (
          <EmptyState
            icon={Bookmark}
            title="No saved searches yet"
            description="Save your frequent search queries to quickly find matched tasks and receive updates."
            action={
              <Button variant="primary" size="sm" onClick={() => setIsCreating(true)}>
                Create First Saved Search
              </Button>
            }
          />
        ) : (
          <div className="space-y-3">
            {savedSearches.map((s, idx) => {
              const isLockedSlot = !isPremium && idx >= 1;

              if (isLockedSlot) {
                return (
                  <PremiumLockOverlay
                    key={s.id || idx}
                    isLocked={true}
                    variant="light"
                    cost={ECONOMY.PREMIUM_7_DAYS_COST}
                    duration="7 days"
                    title="Unlock Unlimited Saved Searches"
                    description="Save multiple customized search filters with automated email and notification alerts."
                    onUnlock={handleUnlock}
                  >
                    <div className="flex items-center justify-between rounded-card border border-surface-border bg-surface-card p-4">
                      <div>
                        <h3 className="font-bold text-surface-heading">{s.name}</h3>
                        <p className="text-xs text-surface-muted">Query: &quot;{s.query}&quot;</p>
                      </div>
                    </div>
                  </PremiumLockOverlay>
                );
              }

              return (
                <div
                  key={s.id}
                  className="flex flex-col gap-3 rounded-card border border-surface-border bg-surface-card p-4 shadow-soft transition-all hover:border-teal/30 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Bookmark className="h-4 w-4 text-brand-text shrink-0" aria-hidden="true" />
                      <h3 className="font-display text-sm font-bold text-surface-heading truncate">
                        {s.name}
                      </h3>
                      {s.alerts && (
                        <Badge variant="teal" size="sm">
                          <Bell className="mr-1 h-3 w-3" />
                          Alerts Active
                        </Badge>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-surface-muted truncate">
                      Keywords: &ldquo;{s.query}&rdquo;
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRunSearch(s.query)}
                      leftIcon={<Search className="h-3.5 w-3.5" />}
                    >
                      Run Search
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteMutation.mutate(s.id)}
                      isLoading={deleteMutation.isPending}
                      aria-label={`Delete saved search ${s.name}`}
                      className="text-danger dark:text-red-400 hover:bg-danger/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default SavedSearchesPage;

