import React, { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Tabs } from '../components/ui/Tabs.jsx';
import {
  OrganisationsTab,
  ReportsTab,
  AuditLogTab,
  StatsTab,
  LlmUsageTab,
} from '../features/admin/index.js';
import { Building2, Flag, FileText, BarChart3, Cpu } from 'lucide-react';

export function AdminPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get('tab') || 'organisations';

  const handleTabChange = (newTabId) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set('tab', newTabId);
        return next;
      },
      { replace: true }
    );
  };

  const tabs = useMemo(
    () => [
      {
        id: 'organisations',
        label: 'Organisations to verify',
        icon: <Building2 className="h-4 w-4" />,
        content: <OrganisationsTab />,
      },
      {
        id: 'reports',
        label: 'Reports',
        icon: <Flag className="h-4 w-4" />,
        content: <ReportsTab />,
      },
      {
        id: 'audit',
        label: 'Audit log',
        icon: <FileText className="h-4 w-4" />,
        content: <AuditLogTab />,
      },
      {
        id: 'stats',
        label: 'Stats',
        icon: <BarChart3 className="h-4 w-4" />,
        content: <StatsTab />,
      },
      {
        id: 'ai-usage',
        label: 'AI usage',
        icon: <Cpu className="h-4 w-4" />,
        content: <LlmUsageTab />,
      },
    ],
    []
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-4 sm:px-6 lg:px-8">
      {/* Exactly one visible h1 */}
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-surface-heading sm:text-3xl">
          Admin Console
        </h1>
        <p className="mt-1 font-body text-sm text-[#4B5563] dark:text-surface-muted">
          Campus network controls, organisation verification, reports moderation, and platform
          integrity.
        </p>
      </div>

      <div className="bg-surface-mutedBg rounded-card border border-surface-border p-1 shadow-soft sm:p-2">
        <Tabs
          tabs={tabs}
          activeTab={currentTab}
          onChange={handleTabChange}
          ariaLabel="Admin Console Sections"
        />
      </div>
    </div>
  );
}

export default AdminPage;
