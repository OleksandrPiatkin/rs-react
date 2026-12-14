import type { Units } from './weather';

export interface SearchRequest {
  query: string;
  units: Units;
}
