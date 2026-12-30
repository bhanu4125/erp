/** Strict IFSC format: 4 bank letters, literal 0, then 6 alphanumeric branch characters. */
export const IFSC_REGEX = /^[A-Za-z]{4}0[A-Za-z0-9]{6}$/;

export const ACCOUNT_REGEX = /^\d{9,18}$/;

export function isValidIfsc(value: string): boolean {
  return IFSC_REGEX.test(value.trim());
}

/** Returns an error message for an IFSC value, or null when it is valid/empty-checked by caller. */
export function ifscValidationError(value: string): string | null {
  const trimmed = value.trim();
  if (trimmed === "") return "IFSC is required.";
  if (!isValidIfsc(trimmed)) return "Enter a valid IFSC, e.g. SBIN0123456 (4 letters, 0, 6 characters).";
  return null;
}

export function isValidAccountNumber(value: string): boolean {
  return ACCOUNT_REGEX.test(value.trim());
}

/** Masks all but the last 4 digits of an account number. */
export function maskAccount(account: string): string {
  if (account.length <= 4) return account;
  return `${"•".repeat(Math.max(0, account.length - 4))}${account.slice(-4)}`;
}
