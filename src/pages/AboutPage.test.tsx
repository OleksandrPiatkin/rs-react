import { screen } from '@testing-library/react';
import { renderWithRouter } from '../test/renderWithRouter';

describe('AboutPage', () => {
  it('renders the about page header', () => {
    renderWithRouter('/about');

    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
    expect(screen.getByText('This is the about page.')).toBeInTheDocument();
  });
});
