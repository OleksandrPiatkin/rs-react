import { type ChangeEvent } from 'react';
import type { Units } from '../interfaces/weather';
import { UNIT_LABELS, UNITS } from '../constants/units';
import { isUnitsCorrect } from '../helpers/units';

interface UnitSelectProps {
  units: Units;
  onUnitsChange: (units: Units) => void;
}

export function UnitSelect({ units, onUnitsChange }: UnitSelectProps) {
  function handleSelect(event: ChangeEvent<HTMLSelectElement>) {
    if (isUnitsCorrect(event.target.value)) {
      onUnitsChange(event.target.value);
    }
  }

  return (
    <>
      <label htmlFor="units" className="visually-hidden">
        Units
      </label>
      <select id="units" value={units} onChange={handleSelect}>
        {UNITS.map((unit: Units) => (
          <option key={unit} value={unit}>
            {UNIT_LABELS[unit]}
          </option>
        ))}
      </select>
    </>
  );
}
