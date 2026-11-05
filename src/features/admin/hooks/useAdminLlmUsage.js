import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../api/adminApi.js';
import { queryKeys } from '../../../lib/api/query.js';

export function useAdminLlmUsage() {
  const query = useQuery({
    queryKey: queryKeys.admin.llmUsage,
    queryFn: () => adminApi.getLlmUsage(),
  });

  return {
    ...query,
    summary: query.data?.summary || {
      callsPerDay: 0,
      estimatedCost: '$0.00',
      fallbackRate: '0.0%',
    },
    history: query.data?.history || [],
    modelBreakdown: query.data?.modelBreakdown || [],
  };
}

