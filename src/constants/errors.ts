export const API_ERRORS = [
  'notFound',
  'tooManyRequests',
  'server',
  'invalidResponse',
  'badRequest',
] as const;

export const API_ERROR_MESSAGES: Record<(typeof API_ERRORS)[number], (query?: string) => string> = {
  notFound: (query?: string) => `We couldn't find "${query}". Check the spelling and try again.`,
  tooManyRequests: () => 'Too many requests. Please try again later.',
  server: () => 'Service unavailable right now. Please try again later.',
  invalidResponse: () => 'Invalid response from server. Please try again later.',
  badRequest: () => 'Bad request. Please try again later.',
};

export const REQUEST_ERRORS = ['timeout', 'offline', 'unknown'] as const;

export const REQUEST_ERROR_MESSAGES: Record<(typeof REQUEST_ERRORS)[number], string> = {
  timeout: 'Request timeout. Please try again later.',
  offline: 'No internet connection. Please check your connection and try again.',
  unknown: 'An unknown error occurred. Please try again later.',
};
