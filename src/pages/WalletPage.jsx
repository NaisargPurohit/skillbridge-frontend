import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../lib/api/client.js';
import { queryKeys } from '../lib/api/query.js';
import { CoinChip } from '../components/ui/CoinChip.jsx';
import { Coin } from '../components/story/Coin.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { ECONOMY } from '../config/economy.js';
import { ArrowDownLeft, ArrowUpRight, Gift, Coins } from 'lucide-react';

export function WalletPage() {
  const { data: wallet, isLoading: isWalletLoading } = useQuery({
    queryKey: queryKeys.wallet.root,
    queryFn: () => apiClient.get('/api/wallet'),
  });

  const { data: historyData, isLoading: isHistoryLoading } = useQuery({
    queryKey: queryKeys.wallet.history,
    queryFn: () => apiClient.get('/api/wallet/history'),
  });

  const isLoading = isWalletLoading || isHistoryLoading;
  const rawList = historyData?.items || historyData?.transactions || wallet?.entries || wallet?.transactions || [];
  const transactions = rawList.map((tx) => {
    const delta = tx.delta ?? tx.amount ?? 0;
    const isEarned = tx.type === 'earned' || tx.type === 'earn' || delta > 0;
    const isBonus = tx.type === 'bonus' || tx.reason === 'signup_bonus';
    const description = tx.description || tx.meta?.note || (tx.reason ? tx.reason.replace(/_/g, ' ') : (delta > 0 ? 'Verified task reward' : 'Coin stake/spend'));
    const formattedDesc = description.charAt(0).toUpperCase() + description.slice(1);
    const date = tx.createdAt || tx.date || new Date().toISOString();
    return {
      ...tx,
      id: tx.id || tx._id || `${date}-${delta}`,
      amount: delta,
      isEarned,
      isBonus,
      description: formattedDesc,
      date,
    };
  });

  const lifetimeEarned = transactions.length > 0
    ? transactions.filter((tx) => tx.amount > 0).reduce((acc, tx) => acc + tx.amount, 0)
    : (wallet?.lifetimeEarned ?? wallet?.balance ?? 0);

  const hasPending = wallet?.pendingBalance != null;

  const displayBalance =
    (wallet?.balance === 0 || wallet?.balance == null) && rawList[0]?.balanceAfter != null
      ? rawList[0].balanceAfter
      : (wallet?.balance ?? 0);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-surface-heading sm:text-3xl">
          SkillCoin Wallet
        </h1>
        <p className="mt-1 font-body text-sm text-[#4B5563] dark:text-surface-muted">
          Your verified micro-task earnings, onboarding balance, and transaction history.
        </p>
      </div>

      {/* Notice Banner: No cash value note & 100 welcome coins note */}
      <div className="flex items-start gap-3.5 rounded-card border border-amber/30 bg-amber/10 p-4 text-xs text-[#92400E] dark:text-amber">
        <div className="shrink-0 pt-0.5">
          <Coin size={26} ariaHidden />
        </div>
        <div className="space-y-1">
          <p className="font-semibold text-surface-heading">
            SkillCoins have no cash value and cannot be bought
          </p>
          <p className="text-[#92400E] dark:text-[#FCD34D]">
            New accounts receive <strong>{ECONOMY.INITIAL_WELCOME_COINS} SkillCoins</strong> upon sign up. SkillCoins are virtual campus micro-work recognition points with <strong>no cash value</strong> that cannot be bought or exchanged for money. They are spent only on premium features and a {ECONOMY.PAID_WORK_CLAIM_STAKE}-coin paid-task stake that is returned if you are not selected.
          </p>
        </div>
      </div>

      {/* Balance Metric Cards */}
      <div className={`grid gap-4 ${hasPending ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
        <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft sm:p-6">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#4B5563] dark:text-surface-muted">
            Current Balance
          </span>
          <div className="mt-3 flex items-center gap-2">
            {isLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <CoinChip amount={displayBalance} size="lg" animateBounce animateOnChange />
            )}
          </div>
        </div>

        {hasPending && (
          <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft sm:p-6">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#4B5563] dark:text-surface-muted">
              Pending Verification
            </span>
            <div className="mt-3 flex items-center gap-2">
              {isLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <span className="font-display text-2xl font-bold text-[#4B5563] dark:text-surface-muted tabular-nums">
                  +{wallet?.pendingBalance ?? 0}
                </span>
              )}
            </div>
          </div>
        )}

        <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft sm:p-6">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#4B5563] dark:text-surface-muted">
            Lifetime Earned
          </span>
          <div className="mt-3 flex items-center gap-2">
            {isLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <span className="font-display text-2xl font-bold text-surface-heading tabular-nums">
                {lifetimeEarned}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-surface-heading">Transaction History</h2>
            <p className="mt-0.5 text-xs text-[#4B5563] dark:text-surface-muted">
              All earned, bonus, and spent virtual SkillCoins from GET /api/wallet/history
            </p>
          </div>
          <span className="rounded-chip bg-surface-page px-2.5 py-1 text-xs font-semibold text-surface-heading">
            {transactions.length} entries
          </span>
        </div>

        {isLoading ? (
          <div className="mt-4 space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <div className="mt-6 rounded-card border border-dashed border-surface-border p-8 text-center">
            <Coins className="mx-auto h-8 w-8 text-[#4B5563] dark:text-surface-muted" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium text-surface-heading">No transactions recorded yet</p>
            <p className="mt-1 text-xs text-[#4B5563] dark:text-surface-muted">
              Complete your first verified micro-task to earn +{ECONOMY.TASK_COMPLETED_REWARD} SkillCoins!
            </p>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-teal/10">
            {transactions.map((tx) => {
              const isEarned = tx.isEarned;
              const isBonus = tx.isBonus;

              return (
                <div key={tx.id} className="flex items-center justify-between py-3.5">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-chip ${
                        isEarned
                          ? 'bg-leaf/15 text-[#15803d] dark:text-[#15803d] dark:text-green-400'
                          : isBonus
                          ? 'bg-amber/15 text-[#92400E] dark:text-amber'
                          : 'bg-danger/15 text-danger dark:text-red-400'
                      }`}
                    >
                      {isEarned ? (
                        <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
                      ) : isBonus ? (
                        <Gift className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-surface-heading">{tx.description}</p>
                      <p className="text-xs text-[#4B5563] dark:text-surface-muted">
                        {new Date(tx.date).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`font-display text-sm font-bold tabular-nums ${
                      tx.amount > 0 ? 'text-[#15803d] dark:text-[#15803d] dark:text-green-400' : 'text-danger dark:text-red-400'
                    }`}
                  >
                    {tx.amount > 0 ? `+${tx.amount}` : tx.amount} coins
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default WalletPage;
