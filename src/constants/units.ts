import type { Units } from '../interfaces/weather';

export const UNITS = ['metric', 'imperial'] as const;

export const UNIT_LABELS: Record<(typeof UNITS)[number], string> = {
  metric: '°C',
  imperial: '°F',
};

export const API_UNITS: Record<Units, 'celsius' | 'fahrenheit'> = {
  metric: 'celsius',
  imperial: 'fahrenheit',
};
