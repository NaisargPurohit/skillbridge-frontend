import { useQuery } from '@tanstack/react-query';
import { premiumApi } from '../api/premiumApi.js';
import { queryKeys } from '../../../lib/api/query.js';
import { ECONOMY } from '../../../config/economy.js';

export const DEFAULT_PLANS = [
  {
    id: '7_days',
    plan: '7d',
    name: '7-Day Sprint Pass',
    duration: '7 days',
    days: 7,
    coins: ECONOMY.PREMIUM_7_DAYS_COST,
    cost: ECONOMY.PREMIUM_7_DAYS_COST,
    badge: 'Popular',
    description: 'Perfect for an active sprint. Full access to AI proposal helper, match analytics & roadmaps.',
  },
  {
    id: '30_days',
    plan: '30d',
    name: '30-Day Semester Pass',
    duration: '30 days',
    days: 30,
    coins: ECONOMY.PREMIUM_30_DAYS_COST,
    cost: ECONOMY.PREMIUM_30_DAYS_COST,
    badge: 'Best Value',
    description: 'Extended pass for active contributors. Save coins while building your verified Impact Passport.',
  },
];

export function normalizePlan(p) {
  if (!p) return null;
  const planCode = p.plan || (p.id === '30_days' || p.days === 30 ? '30d' : '7d');
  const days = p.days ?? (planCode === '30d' ? 30 : 7);
  const coins = p.coins ?? p.cost ?? (planCode === '30d' ? ECONOMY.PREMIUM_30_DAYS_COST : ECONOMY.PREMIUM_7_DAYS_COST);
  const id = p.id || (planCode === '30d' ? '30_days' : '7_days');
  const name = p.name || (planCode === '30d' ? '30-Day Semester Pass' : '7-Day Sprint Pass');
  const duration = p.duration || `${days} days`;
  const badge = p.badge || (planCode === '30d' ? 'Best Value' : 'Popular');
  const description = p.description || (planCode === '30d'
    ? 'Extended pass for active contributors. Save coins while building your verified Impact Passport.'
    : 'Perfect for an active sprint. Full access to AI proposal helper, match analytics & roadmaps.');

  return {
    ...p,
    id,
    plan: planCode,
    days,
    coins,
    cost: coins,
    name,
    duration,
    badge,
    description,
  };
}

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

  const rawPlans = data?.data?.plans || data?.plans || DEFAULT_PLANS;
  const plans = Array.isArray(rawPlans) ? rawPlans.map(normalizePlan) : DEFAULT_PLANS;

  return {
    plans,
    isLoading,
    error,
  };
}

export default usePremiumPricing;

