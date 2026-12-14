import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  it('uses the selected units for submited search', async () => {
    render(<App />);

    await userEvent.selectOptions(screen.getAllByLabelText('Units')[0], 'imperial');
    await userEvent.type(screen.getByLabelText('City'), 'London');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(screen.getByText('Searching for: London with units: imperial')).toBeInTheDocument();
  });
});
