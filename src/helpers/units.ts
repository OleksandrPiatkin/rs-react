import type { Units } from '../interfaces/weather';
import { UNITS } from '../constants/units';

export function isUnitsCorrect(value: unknown): value is Units {
  return typeof value === 'string' && UNITS.includes(value as Units);
}
