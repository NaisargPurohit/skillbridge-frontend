import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../api/adminApi.js';
import { queryKeys } from '../../../lib/api/query.js';

export function useAdminStats() {
  const query = useQuery({
    queryKey: queryKeys.admin.stats,
    queryFn: () => adminApi.getStats(),
  });

  return {
    ...query,
    metrics: query.data?.metrics || {
      totalStudents: 0,
      totalOrganisations: 0,
      activeTasks: 0,
      circulatingCoins: 0,
      pendingVerifications: 0,
      resolvedReports: 0,
    },
    tasksByStatus: query.data?.tasksByStatus || [],
  };
}

