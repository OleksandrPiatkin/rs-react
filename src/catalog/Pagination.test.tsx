import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { Pagination } from './Pagination';

function renderPagination(page: number, pages: number, search = '') {
  render(
    <MemoryRouter>
      <Pagination page={page} pages={pages} search={search} />
    </MemoryRouter>,
  );
}

describe('Pagination', () => {
  it('links to the previous and next pages', () => {
    renderPagination(2, 5);
    expect(screen.getByRole('link', { name: 'Previous' })).toHaveAttribute('href', '/?page=1');
    expect(screen.getByRole('link', { name: 'Next' })).toHaveAttribute('href', '/?page=3');
    expect(screen.getByText('Page 2 of 5')).toBeInTheDocument();
  });

  it('disables Previous on the first page', () => {
    renderPagination(1, 5);
    expect(screen.queryByRole('link', { name: 'Previous' })).not.toBeInTheDocument();
    expect(screen.getByText('Previous')).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('link', { name: 'Next' })).toBeInTheDocument();
  });

  it('disables Next on the last page', () => {
    renderPagination(5, 5);
    expect(screen.queryByRole('link', { name: 'Next' })).not.toBeInTheDocument();
    expect(screen.getByText('Next')).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('link', { name: 'Previous' })).toBeInTheDocument();
  });

  it('keeps the search in the links', () => {
    renderPagination(2, 5, 'rick');
    expect(screen.getByRole('link', { name: 'Previous' })).toHaveAttribute(
      'href',
      '/?search=rick&page=1',
    );
    expect(screen.getByRole('link', { name: 'Next' })).toHaveAttribute(
      'href',
      '/?search=rick&page=3',
    );
  });

  it('renders nothing when there are no pages', () => {
    renderPagination(1, 0);
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });
});
