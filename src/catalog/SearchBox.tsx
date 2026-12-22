import { useEffect, useRef, type SubmitEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router';

export function SearchBox() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const search = searchParams.get('search') ?? '';

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.value = search;
    }
  }, [search]);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get('search') ?? '').trim();
    if (inputRef.current) {
      inputRef.current.value = value;
    }

    const params = new URLSearchParams();
    if (value) {
      params.set('search', value);
    }
    params.set('page', '1');
    navigate(`/?${params}`);
  }

  return (
    <form onSubmit={handleSubmit}>
      <input ref={inputRef} name="search" aria-label="Search characters" defaultValue={search} />
      <button type="submit">Search</button>
    </form>
  );
}
