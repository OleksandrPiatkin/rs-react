import { GEOCODING_URL, MAX_RESULTS } from '../constants/api';
import type { GeocodingResponse, GeocodingResult, GeoLocation } from '../interfaces/openMeteo';
import { ApiError } from './ApiError';
import { isRecord } from '../helpers/records';
import { isCity } from '../helpers/city';

function isGeocodingResult(value: unknown): value is GeocodingResult {
  return (
    isRecord(value) &&
    typeof value.id === 'number' &&
    typeof value.name === 'string' &&
    typeof value.latitude === 'number' &&
    typeof value.longitude === 'number'
  );
}

function isGeocodingResponse(value: unknown): value is GeocodingResponse {
  if (!isRecord(value)) {
    return false;
  }

  if (value.results === undefined) {
    return true;
  }

  return Array.isArray(value.results) && value.results.every((result) => isGeocodingResult(result));
}

function toGeoLocation(result: GeocodingResult): GeoLocation {
  return {
    id: String(result.id),
    name: result.name,
    latitude: result.latitude,
    longitude: result.longitude,
    country: result.country,
    admin1: result.admin1,
    admin2: result.admin2,
    admin3: result.admin3,
    admin4: result.admin4,
  };
}

export async function searchLocation(query: string, signal?: AbortSignal): Promise<GeoLocation[]> {
  const params = new URLSearchParams({
    name: query,
    count: MAX_RESULTS.toString(),
    format: 'json',
  });
  const response = await fetch(`${GEOCODING_URL}?${params}`, { signal });

  if (!response.ok) {
    throw ApiError.fromResponse(response);
  }

  const data = await response.json();

  if (!isGeocodingResponse(data)) {
    throw new ApiError('invalidResponse', response.status);
  }

  if (!data.results?.length) {
    throw new ApiError('notFound', response.status);
  }

  const cities = (data.results ?? []).filter((result) => isCity(result));

  return cities.map((city) => toGeoLocation(city));
}
