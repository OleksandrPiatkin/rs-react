import { describe, it, expect } from 'vitest';
import { isUnitsCorrect } from './units';

describe('isUnitsCorrect', () => {
  it.each(['metric', 'imperial'])('returns true for %s', (unit) => {
    expect(isUnitsCorrect(unit)).toBe(true);
  });

  it.each([null, undefined, 'invalid', 123])('returns false for %s', (unit) => {
    expect(isUnitsCorrect(unit)).toBe(false);
  });
});
