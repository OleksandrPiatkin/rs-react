import { FORECAST_URL } from '../constants/api';
import { ApiError } from './ApiError';
import type { ForecastResponse, GeoLocation } from '../interfaces/openMeteo';
import { isRecord } from '../helpers/records';
import type { Units, Weather } from '../interfaces/weather';
import { API_UNITS } from '../constants/units';

type Coordinates = Pick<GeoLocation, 'latitude' | 'longitude'>;

function isForecastResponse(value: unknown): value is ForecastResponse {
  return (
    isRecord(value) &&
    isRecord(value.current) &&
    typeof value.current.temperature_2m === 'number' &&
    typeof value.current.time === 'string'
  );
}

export async function getWeather(
  { latitude, longitude }: Coordinates,
  units: Units,
  signal?: AbortSignal,
): Promise<Weather> {
  const params = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    current: 'temperature_2m,weather_code',
    temperature_unit: API_UNITS[units],
  });
  const response = await fetch(`${FORECAST_URL}?${params.toString()}`, { signal });

  if (!response.ok) {
    throw ApiError.fromResponse(response);
  }

  const data = await response.json();

  if (!isForecastResponse(data)) {
    throw new ApiError('invalidResponse', response.status);
  }

  return {
    tempC: data.current.temperature_2m,
    code: data.current.weather_code,
    fetchedAt: Date.now(),
  };
}
