import { ApiError } from './ApiError';

describe('ApiError', () => {
  it('is a real error with kind and status', () => {
    const error = new ApiError('notFound', 404);

    expect(error).toBeInstanceOf(Error);
    expect(error.kind).toBe('notFound');
    expect(error.status).toBe(404);
  });

  it.each([
    [429, 'tooManyRequests'],
    [400, 'notFound'],
    [401, 'badRequest'],
    [404, 'badRequest'],
    [499, 'badRequest'],
    [500, 'server'],
    [503, 'server'],
    [599, 'server'],
  ] as const)('kindFromStatus maps HTTP %i to %s', (status, kind) => {
    expect(ApiError.kindFromStatus(status)).toBe(kind);
  });

  it('fromResponse uses the response status', () => {
    const response = new Response('error', { status: 404 });
    const error = ApiError.fromResponse(response);

    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(404);
  });
});
