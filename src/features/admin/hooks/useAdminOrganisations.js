import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../api/adminApi.js';
import { queryKeys } from '../../../lib/api/query.js';

export function useAdminOrganisations(status = 'pending') {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: queryKeys.admin.organisations(status),
    queryFn: () => adminApi.getOrganisations(status),
  });

  const approveMutation = useMutation({
    mutationFn: (id) => adminApi.approveOrganisation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'organisations'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.auditLog(1, 10) });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.stats });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }) => adminApi.rejectOrganisation(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'organisations'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.auditLog(1, 10) });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.stats });
    },
  });

  return {
    ...query,
    organisations: query.data?.items || query.data?.organisations || (Array.isArray(query.data) ? query.data : []),
    total: query.data?.total ?? (Array.isArray(query.data) ? query.data.length : (query.data?.items?.length || 0)),
    approveOrganisation: approveMutation.mutateAsync,
    isApproving: approveMutation.isPending,
    rejectOrganisation: rejectMutation.mutateAsync,
    isRejecting: rejectMutation.isPending,
  };
}

