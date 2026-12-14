import type { Units } from './weather';
import type { GeoLocation } from './openMeteo';
import type { Weather } from './weather';

export interface SearchRequest {
  query: string;
  units: Units;
}

export interface WeatherResult {
  location: GeoLocation;
  weather: Weather;
  units: Units;
}

export type SearchState =
  | { phase: 'idle'; result?: WeatherResult }
  | { phase: 'searching'; request: SearchRequest; result?: WeatherResult }
  | { phase: 'searchFailed'; request: SearchRequest; error: string; result?: WeatherResult }
  | { phase: 'choosing'; request: SearchRequest; matches: GeoLocation[]; result?: WeatherResult }
  | {
      phase: 'loadingWeather';
      request: SearchRequest;
      matches: GeoLocation[];
      selected: GeoLocation;
      result?: WeatherResult;
    }
  | {
      phase: 'weatherFailed';
      request: SearchRequest;
      matches: GeoLocation[];
      selected: GeoLocation;
      error: string;
      result?: WeatherResult;
    }
  | { phase: 'done'; request: SearchRequest; matches: GeoLocation[]; result: WeatherResult };

export type SearchPhase = SearchState['phase'];

export interface SearchActions {
  search: (request: SearchRequest) => void;
  pick: (location: GeoLocation) => void;
  cancel: () => void;
}

export type WeatherSearch = SearchState & SearchActions;
