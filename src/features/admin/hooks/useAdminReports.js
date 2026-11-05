import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../api/adminApi.js';
import { queryKeys } from '../../../lib/api/query.js';

export function useAdminReports(status = 'all') {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: queryKeys.admin.reports(status),
    queryFn: () => adminApi.getReports(status),
  });

  const actionMutation = useMutation({
    mutationFn: ({ id, action, note }) => adminApi.takeReportAction(id, action, note),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'reports'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'audit-log'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.stats });
    },
  });

  return {
    ...query,
    reports: query.data?.reports || [],
    total: query.data?.total || 0,
    takeReportAction: actionMutation.mutateAsync,
    isTakingAction: actionMutation.isPending,
  };
}

