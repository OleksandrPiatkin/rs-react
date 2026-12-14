import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { UnitSelect } from './UnitSelect';
import { UNIT_LABELS, UNITS } from '../constants/units';

describe('UnitSelect', () => {
  it('calls onUnitsChange when the select is changed', async () => {
    const onUnitsChange = vi.fn();
    render(<UnitSelect units="metric" onUnitsChange={onUnitsChange} />);

    await userEvent.selectOptions(screen.getByLabelText('Units'), 'imperial');

    expect(onUnitsChange).toHaveBeenCalledWith('imperial');
    expect(onUnitsChange).toHaveBeenCalledTimes(1);
  });

  it('offers one option for each unit', () => {
    render(<UnitSelect units="metric" onUnitsChange={vi.fn()} />);

    expect(screen.getAllByRole('option')).toHaveLength(UNITS.length);
    for (const unit of UNITS) {
      expect(screen.getByRole('option', { name: UNIT_LABELS[unit] })).toHaveValue(unit);
    }
  });

  it('is controlled: the shown value follows the prop', () => {
    const { rerender } = render(<UnitSelect units="metric" onUnitsChange={vi.fn()} />);
    const select = screen.getByLabelText('Units');

    expect(select).toHaveValue('metric');

    rerender(<UnitSelect units="imperial" onUnitsChange={vi.fn()} />);

    expect(select).toHaveValue('imperial');
  });

  it('does not report a value that is not a valid unit', () => {
    const onUnitsChange = vi.fn();
    render(<UnitSelect units="metric" onUnitsChange={onUnitsChange} />);

    fireEvent.change(screen.getByLabelText('Units'), { target: { value: 'invalid' } });

    expect(onUnitsChange).not.toHaveBeenCalled();
  });
});
