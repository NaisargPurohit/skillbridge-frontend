import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../lib/api/client.js';
import { queryKeys } from '../lib/api/query.js';
import { Button } from '../components/ui/Button.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { Leaf, Search, Clock, ArrowRight, Tag } from 'lucide-react';

export function TasksPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const { data, isLoading } = useQuery({
    queryKey: queryKeys.projects.all,
    queryFn: () => apiClient.get('/api/projects'),
  });

  const projects = data?.projects || [];

  const filteredProjects = projects.filter((project) => {
    const matchesSearch =
      project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.tags?.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory =
      selectedCategory === 'all' ||
      project.category.toLowerCase() === selectedCategory.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  const categories = ['all', 'Data & Research', 'Design & Media', 'Writing & Translation'];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Browse Micro-Tasks
        </h1>
        <p className="mt-1 font-body text-sm text-surface-muted">
          Verified, fixed-scope tasks for campus organisations. Apply and complete to earn SkillCoins.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-card border border-teal/15 bg-white p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-surface-muted" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search tasks by skill or topic..."
            className="w-full rounded-card border border-teal/20 bg-sand py-2 pl-9 pr-3 text-sm focus:border-teal focus:outline-none focus:ring-1 focus:ring-teal"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-chip px-3 py-1 text-xs font-semibold capitalize transition-all ${
                selectedCategory === cat
                  ? 'bg-teal text-sand shadow-soft'
                  : 'bg-sand text-surface-muted hover:text-ink'
              }`}
            >
              {cat === 'all' ? 'All Categories' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Tasks Grid */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-card border border-teal/15 bg-white p-6 space-y-3">
              <Skeleton className="h-6 w-24" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ))}
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="rounded-card border border-teal/15 bg-white p-12 text-center">
          <p className="font-display text-lg font-semibold text-ink">No tasks match your filter</p>
          <p className="mt-1 text-sm text-surface-muted">
            Try adjusting your search query or reset category filter.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('all');
            }}
          >
            Reset Filters
          </Button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="flex flex-col justify-between rounded-card border border-teal/15 bg-white p-5 shadow-soft transition-all duration-micro hover:border-teal/40 hover:shadow-soft-lg"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-chip bg-teal-soft/80 px-2.5 py-0.5 text-xs font-semibold text-teal">
                    {project.category}
                  </span>
                  <div className="flex items-center gap-2">
                    {project.isGreenTask && (
                      <span
                        title="Green Task"
                        className="inline-flex items-center gap-1 rounded-chip bg-leaf/15 px-2 py-0.5 text-[11px] font-bold text-leaf"
                      >
                        <Leaf className="h-3 w-3" />
                        <span>Green</span>
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 rounded-chip bg-sand px-2 py-0.5 text-xs font-semibold text-teal border border-teal/15">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      <span>{project.estimatedHours}h effort</span>
                    </span>
                  </div>
                </div>

                <h2 className="mt-3 font-display text-lg font-bold text-ink">{project.title}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-surface-muted line-clamp-3">
                  {project.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {project.tags?.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-chip bg-sand px-2 py-0.5 text-[10px] text-surface-muted border border-teal/10"
                    >
                      <Tag className="h-2.5 w-2.5" />
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 border-t border-teal/10 pt-3 flex items-center justify-between">
                <span className="text-xs font-medium text-surface-muted">+20 coins on completion</span>
                <Link to={`/tasks/${project.id}`}>
                  <Button variant="primary" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                    View Scope
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default TasksPage;

