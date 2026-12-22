import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { RootError } from './RootError';
import { createMemoryRouter, RouterProvider } from 'react-router';

function renderWithError(route: { element?: ReactNode; loader?: () => never }) {
  const router = createMemoryRouter([{ path: '/', errorElement: <RootError />, ...route }], {
    initialEntries: ['/'],
  });
  render(<RouterProvider router={router} />);
}

function ThrowError({ error }: { error: Error }): ReactNode {
  throw error;
}

describe('RootError', () => {
  it('renders error message', () => {
    renderWithError({ element: <ThrowError error={new Error('Test error')} /> });
    expect(screen.getByText('Test error')).toBeInTheDocument();
  });

  it('renders fallback when error message is empty', () => {
    renderWithError({ element: <ThrowError error={new Error()} /> });
    expect(screen.getByText('Unexpected error')).toBeInTheDocument();
  });

  it('renders status of a 404 response', async () => {
    renderWithError({
      loader: () => {
        throw new Response(null, { status: 404, statusText: 'Not Found' });
      },
    });
    expect(await screen.findByText('404 Not Found')).toBeInTheDocument();
  });

  it('renders a thrown string', async () => {
    renderWithError({
      loader: () => {
        // oxlint-disable-next-line no-throw-literal -- a thrown string is the case under test
        throw 'Plain text error';
      },
    });
    expect(await screen.findByText('Plain text error')).toBeInTheDocument();
  });

  it('renders data of a 404 response', async () => {
    renderWithError({
      loader: () => {
        throw new Response('Character not found', { status: 404 });
      },
    });
    expect(await screen.findByText('Character not found')).toBeInTheDocument();
  });
});
