import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../api/adminApi.js';
import { queryKeys } from '../../../lib/api/query.js';

export function useAdminHealth() {
  const healthQuery = useQuery({
    queryKey: queryKeys.system.health,
    queryFn: () => adminApi.getHealth(),
  });

  const readinessQuery = useQuery({
    queryKey: queryKeys.system.readiness,
    queryFn: () => adminApi.getReadiness(),
  });

  const integrityQuery = useQuery({
    queryKey: queryKeys.admin.integrity,
    queryFn: () => adminApi.getIntegrity(),
  });

  return {
    health: healthQuery.data || { status: 'unknown', uptime: 0, db: 'unknown' },
    readiness: readinessQuery.data || {
      status: 'unknown',
      uptime: 0,
      database: { status: 'unknown', pingMs: 0 },
      jobs: { status: 'unknown' },
      llm: { provider: 'unknown', mode: 'unknown' },
    },
    integrity: integrityQuery.data || {
      timestamp: null,
      clean: true,
      errorCount: 0,
      warningCount: 0,
      checks: [],
    },
    isLoading: healthQuery.isLoading || readinessQuery.isLoading || integrityQuery.isLoading,
    isError: healthQuery.isError || readinessQuery.isError || integrityQuery.isError,
    error: healthQuery.error || readinessQuery.error || integrityQuery.error,
    refetchIntegrity: () => integrityQuery.refetch(),
    refetchAll: () => {
      healthQuery.refetch();
      readinessQuery.refetch();
      integrityQuery.refetch();
    },
  };
}
