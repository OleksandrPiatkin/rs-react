import { data, redirect, type LoaderFunctionArgs } from 'react-router';

const API_URL = 'https://rickandmortyapi.com/api/character';

export interface Character {
  id: number;
  name: string;
  status: string;
  species: string;
  type: string;
  gender: string;
  origin: {
    name: string;
    url: string;
  };
  location: {
    name: string;
    url: string;
  };
  image: string;
  episode: string[];
  url: string;
  created: string;
}

export interface CharactersResponse {
  info: {
    count: number;
    pages: number;
    next: string | null;
    prev: string | null;
  };
  results: Character[];
}

export interface ListLoaderData {
  characters: Character[];
  pages: number;
  page: number;
  search: string;
}

export interface ListErrorData {
  message: string;
  linkTo?: string;
}

export function listUrl(search: string, page: number): string {
  const params = new URLSearchParams();
  if (search) {
    params.set('search', search);
  }
  params.set('page', String(page));
  return `/?${params}`;
}

export function connectionError(
  message: string = 'Connection error',
  errorCode: number = 503,
): never {
  throw data<ListErrorData>({ message }, { status: errorCode });
}

async function fetchCharacters(search: string, page: number, signal: AbortSignal) {
  const apiUrl = new URL(API_URL);
  apiUrl.searchParams.set('page', String(page));
  if (search) {
    apiUrl.searchParams.set('name', search);
  }

  try {
    return await fetch(apiUrl, { signal });
  } catch (error) {
    if (signal.aborted) {
      const errorMessage = error instanceof Error ? error.message : undefined;

      return connectionError(errorMessage, 499);
    }

    return connectionError();
  }
}

export async function listLoader({ request, params }: LoaderFunctionArgs): Promise<ListLoaderData> {
  const url = new URL(request.url);
  const pageParam = url.searchParams.get('page') ?? '';
  const search = url.searchParams.get('search') ?? '';

  const isPageNumberInvalid = !/^[1-9]\d*$/u.test(pageParam);

  if (isPageNumberInvalid) {
    url.searchParams.set('page', '1');
    const path = params.id ? `/details/${params.id}` : '/';

    throw redirect(`${path}?${url.searchParams}`);
  }

  const pageNumber = Number(pageParam);
  const response = await fetchCharacters(search, pageNumber, request.signal);
  if (response.status === 404) {
    if (search && pageNumber === 1) {
      return { characters: [], pages: 0, page: pageNumber, search };
    }
    if (!search && pageNumber === 1) {
      throw data<ListErrorData>(
        { message: 'Server error', linkTo: listUrl('', 1) },
        { status: 404 },
      );
    }
    const message = search
      ? `Page ${pageNumber} doesn't exist for ${search}`
      : `Page ${pageNumber} doesn't exist`;
    throw data<ListErrorData>({ message, linkTo: listUrl(search, 1) }, { status: 404 });
  }

  if (!response.ok) {
    return connectionError();
  }

  const body = (await response.json()) as CharactersResponse;
  return { characters: body.results, pages: body.info.pages, page: pageNumber, search };
}
