import { render, screen } from '@testing-library/react';
import { ListError } from './ListError';
import { createMemoryRouter, data, RouterProvider } from 'react-router';

function renderWithError(loader: () => never) {
  const router = createMemoryRouter([{ path: '/', loader, errorElement: <ListError /> }]);
  render(<RouterProvider router={router} />);
}

describe('ListError', () => {
  it('renders the message of an unexpected error', async () => {
    renderWithError(() => {
      throw new Error('Test error');
    });
    expect(await screen.findByRole('alert')).toHaveTextContent('Test error');
  });

  it('renders the message and a link when the error has one', async () => {
    renderWithError(() => {
      throw data({ message: "Page 99 doesn't exist", linkTo: '/?page=1' }, { status: 404 });
    });
    expect(await screen.findByRole('alert')).toHaveTextContent("Page 99 doesn't exist");
    expect(screen.getByRole('link')).toHaveAttribute('href', '/?page=1');
  });

  it('renders no link when the error has none', async () => {
    renderWithError(() => {
      throw data({ message: 'Connection error' }, { status: 503 });
    });
    expect(await screen.findByRole('alert')).toHaveTextContent('Connection error');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('renders the message of a plain text error', async () => {
    renderWithError(() => {
      throw data('Not found', { status: 404 });
    });
    expect(await screen.findByRole('alert')).toHaveTextContent('Not found');
  });
});
