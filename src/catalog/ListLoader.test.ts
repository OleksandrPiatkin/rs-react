import type { LoaderFunctionArgs } from 'react-router';
import { vi } from 'vitest';
import { listLoader } from './ListLoader';

const fetchMock = vi.fn<typeof fetch>();

function load(path: string, params: LoaderFunctionArgs['params'] = {}, signal?: AbortSignal) {
  const request = new Request(`http://localhost${path}`, { signal });

  return listLoader({ request, params } as LoaderFunctionArgs);
}

async function loadError(...args: Parameters<typeof load>): Promise<unknown> {
  try {
    await load(...args);
  } catch (error) {
    return error;
  }
  throw new Error('Expected the loader to throw');
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('listLoader', () => {
  it.each([
    ['/?search=rick&page=2', 'rick', '?page=2&name=rick'],
    ['/?page=2', '', '?page=2'],
  ])('loads characters for %s', async (path, search, apiQuery) => {
    const characters = [{ id: 1, name: 'Rick Sanchez' }];
    fetchMock.mockResolvedValue(Response.json({ info: { pages: 4 }, results: characters }));

    expect(await load(path)).toEqual({ characters, pages: 4, page: 2, search });
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe(
      `https://rickandmortyapi.com/api/character${apiQuery}`,
    );
  });
});

it('returns an empty list when nothing matches search', async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 404 }));

  expect(await load('/?search=xxxx&page=1')).toEqual({
    characters: [],
    pages: 0,
    page: 1,
    search: 'xxxx',
  });
});

it.each([
  ['/?page=1', 'Server error', '/?page=1'],
  ['/?page=99', "Page 99 doesn't exist", '/?page=1'],
  ['/?search=rick&page=99', "Page 99 doesn't exist for rick", '/?search=rick&page=1'],
])(
  'return a 404 status with message, when server answer is 404 for %s',
  async (path, message, linkTo) => {
    fetchMock.mockResolvedValue(new Response(null, { status: 404 }));

    expect(await loadError(path)).toMatchObject({
      data: { message, linkTo },
      init: { status: 404 },
    });
  },
);

it('throws a connection error when API response with an error', async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 503 }));

  expect(await loadError('/?page=1')).toMatchObject({
    data: { message: 'Connection error' },
    init: { status: 503 },
  });
});
