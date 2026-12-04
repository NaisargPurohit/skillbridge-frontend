import React from 'react';
import PropTypes from 'prop-types';
import { ECONOMY } from '../../../config/economy.js';
import {
  Coins,
  CheckCircle2,
  Clock,
  AlertTriangle,
} from 'lucide-react';

export function StakePanel({ stake = null, compensation = 'Volunteer' }) {
  const isPaid = compensation === 'Paid' || Boolean(stake);

  if (!isPaid) {
    return null;
  }

  const status = stake?.status || 'held';
  const amount = stake?.amount || ECONOMY.PAID_WORK_CLAIM_STAKE;

  const isHeld = status === 'held';
  const isReleased = status === 'released';
  const isForfeited = status === 'forfeited';

  return (
    <div
      data-testid="stake-panel"
      className="rounded-card border border-surface-border bg-surface-card p-5 shadow-soft space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-surface-border pb-3">
        <div className="flex items-center gap-2">
          <div className="rounded-full bg-amber/15 p-1.5 ring-1 ring-amber/30">
            <Coins className="h-4 w-4 text-amber" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-sm font-bold text-surface-heading">
              Paid Task Commitment Stake
            </h3>
            <p className="text-[11px] text-[#4B5563] dark:text-surface-muted">
              Security stake for college-funded paid assignments
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isHeld && (
            <span
              data-testid="stake-status-badge"
              className="inline-flex items-center gap-1.5 rounded-chip border border-amber/30 bg-amber/15 px-2.5 py-0.5 text-xs font-bold text-[#92400E] dark:text-[#FCD34D]"
            >
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Held in Escrow</span>
            </span>
          )}

          {isReleased && (
            <span
              data-testid="stake-status-badge"
              className="inline-flex items-center gap-1.5 rounded-chip border border-teal/30 bg-brand-soft text-xs font-bold text-[#0B5C55] dark:text-teal-soft"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Stake Released</span>
            </span>
          )}

          {isForfeited && (
            <span
              data-testid="stake-status-badge"
              className="inline-flex items-center gap-1.5 rounded-chip border border-danger/30 bg-danger/10 text-xs font-bold text-danger dark:text-red-400"
            >
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Stake Forfeited</span>
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs">
        <div className="space-y-0.5">
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-lg font-bold text-surface-heading tabular-nums">
              {amount}
            </span>
            <span className="font-semibold text-surface-heading">SkillCoins commitment stake</span>
          </div>
          <p className="text-[#4B5563] dark:text-surface-muted">
            {isHeld &&
              'Currently locked while you complete deliverables. Returned in full to your wallet once task is Accepted.'}
            {isReleased &&
              `Task was officially accepted! Your ${ECONOMY.PAID_WORK_CLAIM_STAKE} SkillCoins commitment stake has been returned in full.`}
            {isForfeited &&
              'Task was abandoned or expired without delivery. Commitment stake was forfeited.'}
          </p>
        </div>

        <div className="text-[11px] text-[#4B5563] dark:text-surface-muted sm:text-right">
          <p className="italic">
            SkillCoins are virtual tokens with no cash value.
          </p>
        </div>
      </div>
    </div>
  );
}

StakePanel.propTypes = {
  stake: PropTypes.shape({
    id: PropTypes.string,
    status: PropTypes.string,
    amount: PropTypes.number,
    heldAt: PropTypes.string,
    releasedAt: PropTypes.string,
  }),
  compensation: PropTypes.string,
};
