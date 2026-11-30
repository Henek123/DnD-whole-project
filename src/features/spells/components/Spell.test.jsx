import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import Spell from './Spell';
import { getCachedSpell, getSpell } from '../api/spells';

vi.mock('../api/spells', () => ({
  getCachedSpell: vi.fn(),
  getSpell: vi.fn()
}));

function renderSpell() {
  return render(
    <Spell
      spellIndex='fireball'
      nameSpell='Fireball'
      savedSpells={[]}
      addSavedSpell={vi.fn()}
      removeSavedSpell={vi.fn()}
    />
  );
}

beforeEach(() => {
  getCachedSpell.mockReturnValue(null);
  getSpell.mockReset();
});

test('shows the school when spell details load without expanding the card', async () => {
  let resolveSpell;
  getSpell.mockReturnValue(new Promise(resolve => {
    resolveSpell = resolve;
  }));

  renderSpell();

  await waitFor(() => expect(getSpell).toHaveBeenCalledWith('fireball'));
  expect(screen.queryByText('Loading spell details...')).not.toBeInTheDocument();

  await act(async () => {
    resolveSpell({
      name: 'Fireball',
      level: 3,
      school: {name: 'Evocation'},
      desc: [],
      higher_level: []
    });
  });

  expect(screen.getByText('Evocation')).toBeInTheDocument();
  expect(screen.queryByText('Loading spell details...')).not.toBeInTheDocument();
});

test('uses cached school data without showing a loading message', () => {
  getCachedSpell.mockReturnValue({
    name: 'Fireball',
    level: 3,
    school: {name: 'Evocation'}
  });

  renderSpell();

  expect(screen.getByText('Evocation')).toBeInTheDocument();
  expect(screen.queryByText('Loading spell details...')).not.toBeInTheDocument();
  expect(getSpell).not.toHaveBeenCalled();
});

test('bolds dice notation in spell descriptions', () => {
  getCachedSpell.mockReturnValue({
    name: 'Fireball',
    level: 3,
    school: {name: 'Evocation'},
    desc: ['The spell deals 8d6 fire damage and 2D4 extra damage.'],
    higher_level: ['Damage increases by 1d6 for each slot level.']
  });

  renderSpell();
  fireEvent.click(screen.getByRole('button', {name: 'Show spell details'}));

  expect(screen.getByText('8d6').tagName).toBe('B');
  expect(screen.getByText('2D4').tagName).toBe('B');
  expect(screen.getByText('1d6').tagName).toBe('B');
});

test('uses unique detail panel IDs when the same spell is rendered twice', () => {
  getCachedSpell.mockReturnValue({name: 'Fireball', level: 3});
  renderSpell();
  renderSpell();

  const buttons = screen.getAllByRole('button', {name: 'Show spell details'});
  const ids = buttons.map(button => button.getAttribute('aria-controls'));
  expect(ids[0]).not.toBe(ids[1]);
  ids.forEach(id => expect(document.getElementById(id)).toBeInTheDocument());
});

test('allows saved spells to be prepared and unprepared using the labeled control', () => {
  getCachedSpell.mockReturnValue({name: 'Fireball', level: 3});
  const addPreparedSpell = vi.fn();
  const removePreparedSpell = vi.fn();
  const props = {
    saved: true, spellIndex: 'fireball', nameSpell: 'Fireball',
    savedSpells: ['Fireball'], preparedSpells: [], addPreparedSpell,
    removePreparedSpell, removeSavedSpell: vi.fn()
  };
  const {rerender} = render(<Spell {...props} />);
  const checkbox = screen.getByRole('checkbox', {name: 'Prepare Fireball'});
  fireEvent.click(screen.getByText('Prepared'));
  expect(addPreparedSpell).toHaveBeenCalledWith('Fireball');

  rerender(<Spell {...props} preparedSpells={['Fireball']} />);
  expect(checkbox).toBeChecked();
  fireEvent.click(checkbox);
  expect(removePreparedSpell).toHaveBeenCalledWith('Fireball');

  rerender(<Spell {...props} canEditSavedSpells={false} />);
  expect(checkbox).toBeDisabled();
});
