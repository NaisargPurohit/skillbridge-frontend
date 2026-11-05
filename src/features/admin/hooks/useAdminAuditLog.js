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
    logs: query.data?.logs || [],
    pagination: query.data?.pagination || { page, limit, total: 0, totalPages: 1 },
  };
}

