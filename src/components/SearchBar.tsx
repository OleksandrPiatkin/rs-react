import { type ReactNode, useState, type SubmitEvent } from 'react';

interface SearchBarProps {
  onSearch: (query: string) => void;
  children?: ReactNode;
}

export function SearchBar({ onSearch, children }: SearchBarProps) {
  const [searchValue, setSearchValue] = useState('');

  function submitSearch(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedValue = searchValue.trim();

    if (trimmedValue) {
      onSearch(trimmedValue);
    }
  }

  return (
    <form className="search-bar" onSubmit={submitSearch}>
      <label htmlFor="search">City</label>
      <input
        id="search"
        type="text"
        value={searchValue}
        onChange={(e) => setSearchValue(e.target.value)}
      />
      {children}
      <button type="submit">Search</button>
    </form>
  );
}
