export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  country_id?: number;
  country_code?: string;
  feature_code?: string;
  admin1?: string;
  admin2?: string;
  admin3?: string;
  admin4?: string;
  timezone?: string;
  population?: number;
  postcodes?: string[];
}

export interface GeocodingResponse {
  results?: GeocodingResult[];
  generationtime_ms?: number;
}

export interface CurrentForecast {
  interval: string;
  time: string;
  temperature_2m: number;
  weather_code: number;
}

export interface ForecastResponse {
  latitude: number;
  longitude: number;
  current: CurrentForecast;
}

export interface ForecastError {
  error: true;
  reason: string;
}

export interface GeoLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
  admin2?: string;
  admin3?: string;
  admin4?: string;
}
