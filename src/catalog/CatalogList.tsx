import { Outlet, useLoaderData, useNavigation } from 'react-router';
import { type listLoader } from './ListLoader';
import { Spinner } from '../components/Spinner';
import { Pagination } from './Pagination';
import styles from './CatalogList.module.css';

export function CatalogList() {
  const { characters, search, page, pages } = useLoaderData<typeof listLoader>();
  const navigation = useNavigation();
  const nextParams = navigation.location ? new URLSearchParams(navigation.location.search) : null;
  const isPageChanging = nextParams !== null && Number(nextParams.get('page') ?? 1) !== page;
  const isSearchChanging = nextParams !== null && (nextParams.get('search') ?? '') !== search;
  const isListLoading = isPageChanging || isSearchChanging;

  return (
    <div className={styles.listArea}>
      <Pagination page={page} pages={pages} search={search} />
      {isListLoading && <Spinner label="Loading characters…" overlay />}
      {characters.length === 0 ? (
        <p>No characters match {search}</p>
      ) : (
        <div className={styles.catalog}>
          {characters.map((character) => (
            <div key={character.id} className={styles.card}>
              <img src={character.image} alt="" width={300} height={300} loading="lazy" />
              <span>{character.name}</span>
            </div>
          ))}
        </div>
      )}
      <Pagination page={page} pages={pages} search={search} />
      <Outlet />
    </div>
  );
}
