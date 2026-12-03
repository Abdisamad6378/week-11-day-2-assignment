import { describe, it, expect } from 'vitest';
import { formatAmount, generateRef, capitalize } from '../../utils/helpers.js';

describe('formatAmount', () => {
  it('should format a whole number with two decimal places', () => {
    expect(formatAmount(1000)).toBe('KES 1000.00');
  });

  it('should handle zero correctly', () => {
    expect(formatAmount(0)).toBe('KES 0.00');
  });

  it('should throw on invalid input', () => {
    expect(() => formatAmount('1000')).toThrow(TypeError);
    expect(() => formatAmount(NaN)).toThrow(TypeError);
    expect(() => formatAmount(-50)).toThrow(RangeError);
  });
});

describe('generateRef', () => {
  it('should produce unique references', () => {
    const refs = Array.from({ length: 1000 }, () => generateRef());

    expect(new Set(refs).size).toBe(1000);
    refs.forEach((ref) => expect(ref).toMatch(/^REF-[0-9A-F]{12}$/));
  });
});

describe('capitalize', () => {
  it('should capitalize the first letter and leave the rest unchanged', () => {
    expect(capitalize('nairobi')).toBe('Nairobi');
    expect(capitalize('mPesa')).toBe('MPesa');
    expect(capitalize('')).toBe('');
  });
});
