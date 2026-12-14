import { useState } from 'react';

import { SearchBar } from './components/SearchBar';
import { UnitSelect } from './components/UnitSelect';

import type { Units } from './interfaces/weather';
import type { SearchRequest } from './interfaces/search';

export function App() {
  const [units, setUnits] = useState<Units>('metric');
  const [searchQuery, setSearchQuery] = useState<SearchRequest | null>(null);

  return (
    <main>
      <section className="search-section">
        <SearchBar onSearch={(query) => setSearchQuery({ query, units })}>
          <UnitSelect units={units} onUnitsChange={setUnits} />
        </SearchBar>
      </section>
      <section className="results-section">
        {searchQuery && (
          <p>
            Searching for: {searchQuery.query} with units: {searchQuery.units}
          </p>
        )}
      </section>
    </main>
  );
}
