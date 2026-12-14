import type { GeocodingResult } from '../interfaces/openMeteo';
import { EXCLUDED_PLACE_CODES } from '../constants/search';

export function isCity({ feature_code: code }: GeocodingResult): boolean {
  return code !== undefined && code.startsWith('PPL') && !EXCLUDED_PLACE_CODES.has(code);
}
