import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import App from './App';

afterEach(() => {
  cleanup();
  localStorage.clear();
});

test('clamps ability scores before saving and calculating bonuses', () => {
  const { unmount } = render(<App theme="light" />);
  const strength = screen.getByRole('spinbutton', { name: 'Strength' });

  fireEvent.change(strength, { target: { value: '100' } });
  expect(strength.value).toBe('99');
  expect(localStorage.getItem('strength')).toBe('99');
  expect(document.getElementById('str-bonus').textContent).toBe('44');

  unmount();
  render(<App theme="light" />);
  const restoredStrength = screen.getByRole('spinbutton', { name: 'Strength' });
  expect(restoredStrength.value).toBe('99');
  fireEvent.change(restoredStrength, { target: { value: '-1' } });
  expect(restoredStrength.value).toBe('0');
  expect(localStorage.getItem('strength')).toBe('0');

  fireEvent.change(restoredStrength, { target: { value: '' } });
  expect(restoredStrength.value).toBe('');
  expect(localStorage.getItem('strength')).toBe('');
});
