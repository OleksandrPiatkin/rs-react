export const UNITS = ['metric', 'imperial'] as const;

export const UNIT_LABELS: Record<(typeof UNITS)[number], string> = {
  metric: '°C',
  imperial: '°F',
};
