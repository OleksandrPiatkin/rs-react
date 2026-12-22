import { render, screen } from '@testing-library/react';
import { SearchBox } from './SearchBox';
import { createMemoryRouter, RouterProvider } from 'react-router';
import userEvent from '@testing-library/user-event';

function renderSearchBox(url: string) {
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: <SearchBox />,
      },
    ],
    {
      initialEntries: [url],
    },
  );
  render(<RouterProvider router={router} />);
  return router;
}

async function submitSearch(text: string) {
  const user = userEvent.setup();
  const input = screen.getByRole('textbox', { name: 'Search characters' });
  await user.clear(input);
  await user.type(input, text);
  await user.click(screen.getByRole('button', { name: 'Search' }));
}

describe('SearchBox', () => {
  it('shows the search from the URL', () => {
    renderSearchBox('/?search=rick&page=2');
    expect(screen.getByRole('textbox', { name: 'Search characters' })).toHaveValue('rick');
  });

  it('puts a new search in the URL and goes back to page 1', async () => {
    const router = renderSearchBox('/?search=rick&page=2');
    await submitSearch('morty');
    expect(router.state.location.search).toBe('?search=morty&page=1');
    expect(screen.getByRole('textbox', { name: 'Search characters' })).toHaveValue('morty');
  });

  it('trims spaces around the search', async () => {
    const router = renderSearchBox('/?search=rick&page=2');
    await submitSearch('  morty  ');
    expect(router.state.location.search).toBe('?search=morty&page=1');
    expect(screen.getByRole('textbox', { name: 'Search characters' })).toHaveValue('morty');
  });

  it('removes an empty search from the url', async () => {
    const router = renderSearchBox('/?search=rick&page=2');
    await submitSearch(' ');
    expect(router.state.location.search).toBe('?page=1');
    expect(screen.getByRole('textbox', { name: 'Search characters' })).toHaveValue('');
  });

  it('keeps focus in the input after searching with enter', async () => {
    const router = renderSearchBox('/?search=rick&page=2');
    const user = userEvent.setup();
    const input = screen.getByRole('textbox', { name: 'Search characters' });
    await user.clear(input);
    await user.type(input, 'morty{Enter}');
    expect(router.state.location.search).toBe('?search=morty&page=1');
    expect(screen.getByRole('textbox', { name: 'Search characters' })).toHaveFocus();
  });

  it('trims the input when the search stays the same', async () => {
    renderSearchBox('/?search=rick&page=2');
    await submitSearch('  rick  ');
    expect(screen.getByRole('textbox', { name: 'Search characters' })).toHaveValue('rick');
  });
});
