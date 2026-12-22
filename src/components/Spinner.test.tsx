import { render, screen } from '@testing-library/react';
import { Spinner } from './Spinner';

describe('Spinner', () => {
  it('renders custom label', () => {
    render(<Spinner label="Loading characters…" />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading characters…');
  });
});
