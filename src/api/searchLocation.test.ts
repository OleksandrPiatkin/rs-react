import { searchLocation } from './searchLocation';

const gdynia = {
  id: 3099424,
  name: 'Gdynia',
  latitude: 54.51889,
  longitude: 18.53188,
  feature_code: 'PPL',
  country_code: 'PL',
  country: 'Poland',
  admin1: 'Pomerania',
};
const gdyniaPoint = {
  id: 6633713,
  name: 'Gdynia Point',
  latitude: -62.16557,
  longitude: -58.54254,
  feature_code: 'CAPE',
  country_code: 'AQ',
};

function mockFetch(body: unknown, status = 200) {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(JSON.stringify(body), {
      status,
    }),
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('searchLocation', () => {
  it('returns match, mapped to Geolocation', async () => {
    mockFetch({ results: [gdynia, gdyniaPoint], generationtime_ms: 0.2 });

    await expect(searchLocation('Gdynia')).resolves.toEqual([
      {
        id: '3099424',
        name: 'Gdynia',
        latitude: 54.51889,
        longitude: 18.53188,
        country: 'Poland',
        admin1: 'Pomerania',
        admin2: undefined,
        admin3: undefined,
        admin4: undefined,
      },
    ]);
  });
});
