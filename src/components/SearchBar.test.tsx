import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { SearchBar } from './SearchBar';

describe('SearchBar renders', () => {
  it('renders children before the search button', () => {
    render(
      <SearchBar onSearch={vi.fn()}>
        <button>Test</button>
      </SearchBar>,
    );

    const form = screen.getByLabelText('City').closest('form');
    if (!form) {
      throw new Error('Form not found');
    }
    const buttons = within(form).getAllByRole('button');

    expect(buttons.map((button) => button.textContent)).toEqual(['Test', 'Search']);
  });
});

describe('SearchBar search logic', () => {
  it('updates the search value when the input is changed', async () => {
    render(<SearchBar onSearch={vi.fn()} />);

    await userEvent.type(screen.getByLabelText('City'), 'London');

    expect(screen.getByLabelText('City')).toHaveValue('London');
  });
  it('trims the search value when the form is submitted', async () => {
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);

    await userEvent.type(screen.getByLabelText('City'), ' London ');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('London');
  });

  it('submits the form when the enter key is pressed', async () => {
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);

    await userEvent.type(screen.getByLabelText('City'), 'London{Enter}');

    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('London');
  });

  it('does not submit an empty search value', async () => {
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);

    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    await userEvent.type(screen.getByLabelText('City'), '     {Enter}');

    expect(onSearch).not.toHaveBeenCalled();
  });
});
