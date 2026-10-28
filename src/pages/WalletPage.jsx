import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../lib/api/client.js';
import { queryKeys } from '../lib/api/query.js';
import { CoinChip } from '../components/ui/CoinChip.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { Info, ArrowDownLeft, ArrowUpRight, Gift } from 'lucide-react';

export function WalletPage() {
  const { data: wallet, isLoading } = useQuery({
    queryKey: queryKeys.wallet.root,
    queryFn: () => apiClient.get('/api/wallet'),
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          SkillCoin Wallet
        </h1>
        <p className="mt-1 font-body text-sm text-surface-muted">
          Your verified micro-task earnings and campus rewards.
        </p>
      </div>

      {/* Notice Banner */}
      <div className="flex items-start gap-3 rounded-card border border-amber/30 bg-amber/10 p-4 text-xs text-[#B45309]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
        <p>
          SkillCoins are virtual campus recognition tokens. They hold{' '}
          <strong>no cash value</strong> and cannot be redeemed for fiat currency. They can be
          redeemed for campus partner benefits, print credits, and verified digital credentials.
        </p>
      </div>

      {/* Balance Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-card border border-teal/20 bg-white p-6 shadow-soft">
          <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
            Current Balance
          </span>
          <div className="mt-3 flex items-center gap-2">
            {isLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <CoinChip amount={wallet?.balance ?? 0} size="lg" animateBounce />
            )}
          </div>
        </div>

        <div className="rounded-card border border-teal/20 bg-white p-6 shadow-soft">
          <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
            Pending Verification
          </span>
          <div className="mt-3 flex items-center gap-2">
            {isLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <span className="font-display text-2xl font-bold text-surface-muted">
                +{wallet?.pendingBalance ?? 0}
              </span>
            )}
          </div>
        </div>

        <div className="rounded-card border border-teal/20 bg-white p-6 shadow-soft">
          <span className="text-xs font-semibold uppercase tracking-wider text-surface-muted">
            Lifetime Earned
          </span>
          <div className="mt-3 flex items-center gap-2">
            {isLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <span className="font-display text-2xl font-bold text-ink">
                {wallet?.lifetimeEarned ?? 0}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div className="rounded-card border border-teal/15 bg-white p-6 shadow-soft">
        <h2 className="font-display text-lg font-bold text-ink">Transaction History</h2>
        <p className="mt-0.5 text-xs text-surface-muted">
          All earned, bonus, and redeemed virtual SkillCoins
        </p>

        {isLoading ? (
          <div className="mt-4 space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : (
          <div className="mt-4 divide-y divide-teal/10">
            {wallet?.transactions?.map((tx) => {
              const isEarned = tx.type === 'earned';
              const isBonus = tx.type === 'bonus';

              return (
                <div key={tx.id} className="flex items-center justify-between py-3.5">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-chip ${
                        isEarned
                          ? 'bg-leaf/15 text-leaf'
                          : isBonus
                          ? 'bg-amber/15 text-[#B45309]'
                          : 'bg-danger/15 text-danger'
                      }`}
                    >
                      {isEarned ? (
                        <ArrowDownLeft className="h-4 w-4" />
                      ) : isBonus ? (
                        <Gift className="h-4 w-4" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-ink">{tx.description}</p>
                      <p className="text-xs text-surface-muted">
                        {new Date(tx.date).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`font-display text-sm font-bold ${
                      tx.amount > 0 ? 'text-leaf' : 'text-danger'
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

