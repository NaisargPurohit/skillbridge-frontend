import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../lib/api/client.js';
import { queryKeys } from '../lib/api/query.js';
import { Button } from '../components/ui/Button.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import {
  ArrowLeft,
  Leaf,
  CheckCircle2,
  FileCheck,
  Building2,
  AlertCircle,
  Clock,
} from 'lucide-react';

export function TaskDetailPage() {
  const { id } = useParams();
  const toast = useToast();

  const { data: task, isLoading, error } = useQuery({
    queryKey: queryKeys.projects.detail(id),
    queryFn: () => apiClient.get(`/api/projects/${id}`),
  });

  const handleApply = () => {
    toast.success(
      `Your application for "${task.title}" has been submitted. Good luck!`,
      'Application Submitted'
    );
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full rounded-card" />
      </div>
    );
  }

  if (error || !task) {
    return (
      <div className="rounded-card border border-danger/20 bg-white p-8 text-center">
        <AlertCircle className="mx-auto h-10 w-10 text-danger" />
        <h2 className="mt-2 font-display text-xl font-bold text-ink">Task Not Found</h2>
        <p className="mt-1 text-sm text-surface-muted">
          The requested task may have been completed or removed.
        </p>
        <Link to="/tasks" className="mt-4 inline-block">
          <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
            Back to Tasks
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/tasks"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to All Tasks</span>
      </Link>

      <div className="rounded-card border border-teal/20 bg-white p-6 shadow-soft sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-chip bg-teal-soft px-3 py-1 text-xs font-semibold text-teal">
                {task.category}
              </span>
              {task.isGreenTask && (
                <span className="inline-flex items-center gap-1 rounded-chip bg-leaf/15 px-2.5 py-0.5 text-xs font-bold text-leaf">
                  <Leaf className="h-3.5 w-3.5" />
                  <span>Green Task</span>
                </span>
              )}
            </div>

            <h1 className="mt-3 font-display text-2xl font-bold text-ink sm:text-3xl">
              {task.title}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-chip border border-teal/20 bg-teal-soft px-3 py-1 text-sm font-semibold text-teal">
              <Clock className="h-4 w-4" aria-hidden="true" />
              Est. {task.estimatedHours}h effort
            </span>
          </div>
        </div>

        <p className="mt-4 font-body text-base leading-relaxed text-surface-muted">
          {task.description}
        </p>

        {/* Scope Clarity Card */}
        <div className="mt-8 rounded-card border border-teal/15 bg-sand p-6">
          <h2 className="font-display text-lg font-bold text-ink">Scope Clarity &amp; Deliverables</h2>
          <p className="mt-1 text-xs text-surface-muted">
            SkillBridge micro-tasks have clear boundaries. What you need to submit:
          </p>

          <div className="mt-4 space-y-3">
            {task.deliverables?.map((item, index) => (
              <div key={index} className="flex items-start gap-2.5 text-sm text-surface-text">
                <FileCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                <span>{item}</span>
              </div>
            ))}
          </div>

          <div className="mt-6 border-t border-teal/10 pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
              Requirements
            </h3>
            <ul className="mt-2 space-y-1.5 text-sm text-surface-muted">
              {task.requirements?.map((req, index) => (
                <li key={index} className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-teal" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Requester info & Actions */}
        <div className="mt-8 flex flex-col gap-4 border-t border-teal/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            {task.requester?.avatarUrl ? (
              <img
                src={task.requester.avatarUrl}
                alt=""
                className="h-10 w-10 rounded-full border border-teal/20 object-cover"
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-soft text-teal">
                <Building2 className="h-5 w-5" />
              </div>
            )}
            <div>
              <p className="text-sm font-semibold text-ink">{task.requester?.name}</p>
              <p className="text-xs text-surface-muted">{task.requester?.organization}</p>
            </div>
          </div>

          <Button variant="primary" size="lg" onClick={handleApply}>
            Apply
          </Button>
        </div>
      </div>
    </div>
  );
}

export default TaskDetailPage;

