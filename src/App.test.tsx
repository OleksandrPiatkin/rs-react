import { screen } from '@testing-library/react';
import { renderWithRouter } from './test/renderWithRouter';

describe('App', () => {
  it('renders the app', () => {
    renderWithRouter();
    expect(screen.getByRole('heading', { name: 'Character Catalog' })).toBeInTheDocument();
  });
});
