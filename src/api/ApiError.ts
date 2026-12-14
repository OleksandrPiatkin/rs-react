import { API_ERRORS } from '../constants/errors';

export type ApiErrorKind = (typeof API_ERRORS)[number];

export class ApiError extends Error {
  public readonly kind: ApiErrorKind;
  public readonly status?: number;

  constructor(kind: ApiErrorKind, status?: number) {
    super(status === undefined ? kind : `${kind} (HTTP ${status})`);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
  }

  static kindFromStatus(status: number): ApiErrorKind {
    if (status === 400) {
      return 'notFound';
    }

    if (status === 429) {
      return 'tooManyRequests';
    }
    if (status >= 400 && status < 500) {
      return 'badRequest';
    }
    return 'server';
  }

  static fromResponse(response: Response): ApiError {
    return new ApiError(ApiError.kindFromStatus(response.status), response.status);
  }
}
