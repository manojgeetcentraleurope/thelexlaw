/**
 * Single source of truth for "is this lawyer currently premium?".
 * Mirrored server-side by the payments_block_duplicate_premium trigger —
 * keep RENEWAL_WINDOW_DAYS in sync with that trigger.
 */
export const RENEWAL_WINDOW_DAYS = 7;

export interface PremiumLike {
  is_premium?: boolean | null;
  premium_plan?: string | null;
  premium_end_date?: string | null;
}

export interface PremiumStatus {
  /** Premium flag is on and the end date (if any) has not passed. */
  isActive: boolean;
  /** Days left until premium_end_date; null when there is no end date. */
  daysRemaining: number | null;
  /** Active, but ending within RENEWAL_WINDOW_DAYS — renewal is allowed. */
  isExpiringSoon: boolean;
  /** Active and NOT near expiry — no checkout should be offered at all. */
  blocksCheckout: boolean;
  endDate: Date | null;
  endDateLabel: string | null;
  planLabel: string | null;
}

export function getPremiumStatus(lawyer?: PremiumLike | null): PremiumStatus {
  const empty: PremiumStatus = {
    isActive: false,
    daysRemaining: null,
    isExpiringSoon: false,
    blocksCheckout: false,
    endDate: null,
    endDateLabel: null,
    planLabel: null,
  };
  if (!lawyer?.is_premium) return empty;

  const today = new Date(new Date().toDateString());
  const endDate = lawyer.premium_end_date ? new Date(lawyer.premium_end_date) : null;
  const isActive = !endDate || endDate >= today;
  if (!isActive) return empty;

  const daysRemaining = endDate
    ? Math.ceil((endDate.getTime() - today.getTime()) / 86400_000)
    : null;
  const isExpiringSoon = daysRemaining !== null && daysRemaining <= RENEWAL_WINDOW_DAYS;

  return {
    isActive: true,
    daysRemaining,
    isExpiringSoon,
    blocksCheckout: !isExpiringSoon,
    endDate,
    endDateLabel: endDate ? endDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : null,
    planLabel: (lawyer.premium_plan ?? '').includes('year') || lawyer.premium_plan === 'annual'
      ? 'Yearly plan'
      : lawyer.premium_plan
        ? 'Monthly plan'
        : null,
  };
}
