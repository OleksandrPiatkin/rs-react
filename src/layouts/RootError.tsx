import { isRouteErrorResponse, useRouteError } from 'react-router';

export function getMessage(error: unknown): string {
  if (isRouteErrorResponse(error)) {
    const isData = typeof error.data === 'string' && error.data;

    if (isData) {
      return error.data;
    }

    return `${error.status} ${error.statusText}`.trim();
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (typeof error === 'string' && error) {
    return error;
  }

  return 'Unexpected error';
}

export function RootError() {
  const error = useRouteError();
  const message = getMessage(error);

  return (
    <main>
      <div>
        <h1>Something went wrong</h1>
        <p>{message}</p>
      </div>
    </main>
  );
}
