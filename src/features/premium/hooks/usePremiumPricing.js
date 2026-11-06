import { useQuery } from '@tanstack/react-query';
import { premiumApi } from '../api/premiumApi.js';
import { queryKeys } from '../../../lib/api/query.js';
import { ECONOMY } from '../../../config/economy.js';

export const DEFAULT_PLANS = [
  {
    id: '7_days',
    name: '7-Day Sprint Pass',
    duration: '7 days',
    days: 7,
    cost: ECONOMY.PREMIUM_7_DAYS_COST,
    badge: 'Popular',
    description: 'Perfect for an active sprint. Full access to AI proposal helper, match analytics & roadmaps.',
  },
  {
    id: '30_days',
    name: '30-Day Semester Pass',
    duration: '30 days',
    days: 30,
    cost: ECONOMY.PREMIUM_30_DAYS_COST,
    badge: 'Best Value',
    description: 'Extended pass for active contributors. Save coins while building your verified Impact Passport.',
  },
];

/**
 * Hook to fetch premium pricing plans.
 * Defaults to configuration from src/config/economy.js and updates from GET /api/premium/pricing.
 */
export function usePremiumPricing() {
  const { data, isLoading, error } = useQuery({
    queryKey: queryKeys.premium.pricing,
    queryFn: async () => {
      try {
        const res = await premiumApi.getPricing();
        return res;
      } catch {
        // Fallback gracefully to default plans from economy config
        return {
          plans: DEFAULT_PLANS,
        };
      }
    },
    staleTime: 1000 * 60 * 10,
  });

  const plans = data?.plans || DEFAULT_PLANS;

  return {
    plans,
    isLoading,
    error,
  };
}

export default usePremiumPricing;

