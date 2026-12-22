import { useState, type SubmitEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router';

export function SearchBox() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const search = searchParams.get('search') ?? '';

  const [text, setText] = useState(search);
  const [lastSearch, setLastSearch] = useState(search);

  if (search !== lastSearch) {
    setLastSearch(search);
    setText(search);
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = text.trim();
    setText(value);

    const params = new URLSearchParams();
    if (value) {
      params.set('search', value);
    }
    params.set('page', '1');
    navigate(`/?${params}`);
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        name="search"
        aria-label="Search characters"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <button type="submit">Search</button>
    </form>
  );
}
