import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../../lib/api/client.js';
import { queryKeys } from '../../../lib/api/query.js';
import { useAuth } from '../../auth/useAuth.js';
import { CoinChip } from '../../../components/ui/CoinChip.jsx';

/**
 * NavbarCoinChip displays the live student wallet balance in the navbar.
 * Queries GET /api/wallet and animates counts when balance updates.
 */
export function NavbarCoinChip() {
  const { user } = useAuth();

  const { data: wallet } = useQuery({
    queryKey: queryKeys.wallet.root,
    queryFn: () => apiClient.get('/api/wallet'),
    staleTime: 1000 * 30, // 30 seconds
  });

  const balance = wallet?.balance ?? user?.coinBalance ?? user?.coins ?? 0;

  return (
    <Link
      to="/wallet"
      aria-label={`Wallet balance: ${balance} SkillCoins`}
      data-testid="navbar-coin-chip"
      className="inline-flex items-center rounded-chip transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
    >
      <CoinChip amount={balance} size="sm" animateOnChange />
    </Link>
  );
}

export default NavbarCoinChip;

