import { createMemoryRouter, RouterProvider } from 'react-router';
import type { ListLoaderData, Character } from './ListLoader';
import { CatalogList } from './CatalogList';
import { act, render, screen } from '@testing-library/react';

function createCharacter(id: number, name: string): Character {
  return {
    id: id,
    name: name,
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Male',
    origin: { name: 'Pluto', url: '' },
    location: { name: 'Earth', url: '' },
    image: `${id}.jpeg`,
    episode: [],
    url: '',
    created: '',
  };
}

const secoundPage: ListLoaderData = {
  characters: [createCharacter(2, 'Morty Smith'), createCharacter(3, 'Summer Smith')],
  pages: 4,
  page: 2,
  search: 'summer',
};

function renderList(loaderData: ListLoaderData) {
  let isFirstLoad = true;
  const loader = () => {
    if (isFirstLoad) {
      isFirstLoad = false;
      return loaderData;
    }
    return new Promise<never>(() => {});
  };
  const router = createMemoryRouter(
    [
      {
        loader,
        shouldRevalidate: () => true,
        element: <CatalogList />,
        children: [{ path: '/' }, { path: '/details/:id' }],
      },
    ],
    { initialEntries: ['/?search=summer&page=2'] },
  );
  render(<RouterProvider router={router} />);

  return router;
}

describe('CatalogList', () => {
  it('renders characters between two paginations', async () => {
    renderList(secoundPage);
    expect(await screen.findByText('Morty Smith')).toBeInTheDocument();
    expect(await screen.findByText('Summer Smith')).toBeInTheDocument();
    expect(screen.getAllByRole('navigation', { name: 'Pagination' })).toHaveLength(2);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('renders a message instead of the list when nothing matches', async () => {
    renderList({ characters: [], pages: 0, page: 1, search: 'xxxx' });
    expect(await screen.findByText('No characters match xxxx')).toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it.each([
    ['page', '/?search=summer&page=3'],
    ['search', '/?search=morty&page=2'],
  ])('shows spinner while the %s changes', async (_param, url) => {
    const router = renderList(secoundPage);
    await screen.findByText('Summer Smith');
    act(() => {
      void router.navigate(url);
    });
    expect(await screen.findByRole('status')).toHaveTextContent('Loading characters…');
    expect(screen.getByText('Summer Smith')).toBeInTheDocument();
  });

  it.each([
    ['page and search stay the same', '/?search=summer&page=2'],
    ['character details open', '/details/2?search=summer&page=2'],
  ])('shows no spinner when %s', async (_case, url) => {
    const router = renderList(secoundPage);
    await screen.findByText('Summer Smith');
    act(() => {
      void router.navigate(url);
    });
    expect(router.state.navigation.state).toBe('loading');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.getByText('Summer Smith')).toBeInTheDocument();
  });
});
