/**
 * Single source of truth for `lawyer_registrations.status` values.
 * The admin verification queue writes `VERIFIED` (with `verified_at`);
 * sign-in and every other consumer MUST compare against this constant,
 * never a string literal.
 */
export const REGISTRATION_STATUS = {
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
} as const;

export type RegistrationStatus =
  (typeof REGISTRATION_STATUS)[keyof typeof REGISTRATION_STATUS];

export const isVerifiedRegistration = (status: string | null | undefined): boolean =>
  status === REGISTRATION_STATUS.VERIFIED;
