import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../api/adminApi.js';
import { queryKeys } from '../../../lib/api/query.js';

export function useAdminAuditLog(page = 1, limit = 10) {
  const query = useQuery({
    queryKey: queryKeys.admin.auditLog(page, limit),
    queryFn: () => adminApi.getAuditLog(page, limit),
  });

  return {
    ...query,
    logs: query.data?.items || query.data?.logs || (Array.isArray(query.data) ? query.data : []),
    pagination: query.data?.pagination || {
      page: query.data?.page ?? page,
      limit: query.data?.limit ?? limit,
      total: query.data?.total ?? (query.data?.items?.length || 0),
      totalPages: query.data?.totalPages ?? 1,
    },
  };
}

