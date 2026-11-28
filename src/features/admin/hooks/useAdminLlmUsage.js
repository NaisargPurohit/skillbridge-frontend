import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../api/adminApi.js';
import { queryKeys } from '../../../lib/api/query.js';

export function useAdminLlmUsage() {
  const llmQuery = useQuery({
    queryKey: queryKeys.admin.llmUsage,
    queryFn: () => adminApi.getLlmUsage(),
  });

  const aiReportQuery = useQuery({
    queryKey: queryKeys.admin.aiReport(),
    queryFn: () => adminApi.getAiReport(),
  });

  const downloadCsv = async () => {
    const blob = await adminApi.downloadAiReportCsv();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ai-telemetry-report.csv';
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  return {
    ...llmQuery,
    summary: llmQuery.data?.summary || {
      callsPerDay: 0,
      estimatedCost: '$0.00',
      fallbackRate: '0.0%',
    },
    history: llmQuery.data?.history || [],
    modelBreakdown: llmQuery.data?.modelBreakdown || [],
    aiReport: aiReportQuery.data || null,
    aiReportLoading: aiReportQuery.isLoading,
    downloadCsv,
    refetchAll: () => {
      llmQuery.refetch();
      aiReportQuery.refetch();
    },
  };
}


