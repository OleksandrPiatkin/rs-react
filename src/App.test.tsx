import { screen } from '@testing-library/react';
import { renderWithRouter } from './test/renderWithRouter';

describe('App', () => {
  it('renders the app', () => {
    renderWithRouter('/about');
    expect(screen.getByRole('heading', { name: 'Character Catalog' })).toBeInTheDocument();
  });
});
