import { Link } from 'react-router';
import { listUrl } from './ListLoader';
import styles from './Pagination.module.css';

interface PaginationProps {
  page: number;
  pages: number;
  search: string;
}

export function Pagination({ page, pages, search }: PaginationProps) {
  if (pages === 0) {
    return null;
  }

  const hasPrev = page > 1;
  const hasNext = page < pages;

  return (
    <nav aria-label="Pagination" className={styles.pagination}>
      {hasPrev ? (
        <Link to={listUrl(search, page - 1)}>Previous</Link>
      ) : (
        <span aria-disabled="true">Previous</span>
      )}
      <span>
        Page {page} of {pages}
      </span>
      {hasNext ? (
        <Link to={listUrl(search, page + 1)}>Next</Link>
      ) : (
        <span aria-disabled="true">Next</span>
      )}
    </nav>
  );
}
