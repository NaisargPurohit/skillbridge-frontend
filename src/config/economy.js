/**
 * SkillBridge Platform Virtual Economy Configuration.
 *
 * Rules:
 * - SkillCoins are virtual educational reputation points with zero cash value.
 * - They cannot be bought, sold, traded, or converted to real currency.
 * - Premium features are accessible strictly through earned campus micro-work contribution.
 */
export const ECONOMY = {
  INITIAL_WELCOME_COINS: 100,
  TASK_COMPLETED_REWARD: 20,
  RATING_BONUS_REWARD: 5,
  PREMIUM_7_DAYS_COST: 60,
  PREMIUM_30_DAYS_COST: 150,
  PAID_WORK_CLAIM_STAKE: 30,
  APPLICATION_BOOST_COST: 10,
};

export const PRICING_COPY = {
  SEVEN_DAYS: `${ECONOMY.PREMIUM_7_DAYS_COST} coins`,
  THIRTY_DAYS: `${ECONOMY.PREMIUM_30_DAYS_COST} coins`,
  STAKE: `${ECONOMY.PAID_WORK_CLAIM_STAKE}-coin stake`,
  FULL_DISCLAIMER: `7 days: ${ECONOMY.PREMIUM_7_DAYS_COST} coins. 30 days: ${ECONOMY.PREMIUM_30_DAYS_COST} coins. Paid-work claims use a ${ECONOMY.PAID_WORK_CLAIM_STAKE}-coin stake that is returned if you are not selected.`,
  NO_CASH_VALUE: 'SkillCoins are points with no cash value and cannot be bought.',
};

export default ECONOMY;
