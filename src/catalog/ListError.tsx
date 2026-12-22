import { isRouteErrorResponse, Link, useRouteError } from 'react-router';
import { getMessage } from '../layouts/RootError';
import type { ListErrorData } from './ListLoader';

function isListErrorData(data: unknown): data is ListErrorData {
  return typeof data === 'object' && data !== null && 'message' in data;
}

export function ListError() {
  const error = useRouteError();
  const payload = isRouteErrorResponse(error) && isListErrorData(error.data) ? error.data : null;

  return (
    <div role="alert">
      <p>{payload ? payload.message : getMessage(error)}</p>
      {payload?.linkTo && <Link to={payload.linkTo}>Go to page 1</Link>}
    </div>
  );
}
