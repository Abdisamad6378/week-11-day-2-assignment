import { randomUUID } from 'node:crypto';

/**
 * Formats a non-negative amount as Kenyan shillings with two decimals.
 * formatAmount(1000) -> 'KES 1000.00'
 */
export function formatAmount(amount) {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) {
    throw new TypeError('Amount must be a finite number');
  }
  if (amount < 0) {
    throw new RangeError('Amount cannot be negative');
  }
  return `KES ${amount.toFixed(2)}`;
}

/**
 * Basic email check: something@something.something, no spaces.
 */
export function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Generates a unique reference like 'REF-1A2B3C4D5E6F'.
 * Uses crypto.randomUUID so two refs never collide in practice.
 */
export function generateRef(prefix = 'REF') {
  const id = randomUUID().replace(/-/g, '').slice(0, 12).toUpperCase();
  return `${prefix}-${id}`;
}

/**
 * Capitalizes the first letter of a string: 'nairobi' -> 'Nairobi'.
 * Returns an empty string for empty or non-string input.
 */
export function capitalize(str) {
  if (typeof str !== 'string' || str.length === 0) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}
