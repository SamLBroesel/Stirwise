import { describe, expect, it } from 'vitest';
import { parseAmount, parseNumericAmount } from './amount';
import { formatAmount, formatIngredientsText, formatQuantity, formatServings, formatTimerDuration } from './format';
import type { Ingredient, NumericAmount } from './types';

const numeric = (text: string): NumericAmount => parseNumericAmount(text)!;

describe('formatAmount', () => {
  it.each([
    ['500', '500'],
    ['2.5', '2,5'],
    ['1/2', '1/2'],
    ['300-350', '300–350'],
    ['2-2.5', '2–2,5'],
    ['etwas', 'etwas'],
  ])('%s → %s', (text, expected) => {
    expect(formatAmount(parseAmount(text))).toBe(expected);
  });

  it('is empty without an amount', () => {
    expect(formatAmount(null)).toBe('');
  });
});

describe('formatQuantity', () => {
  it('joins amount and unit', () => {
    expect(formatQuantity(parseAmount('300-350'), 'g')).toBe('300–350 g');
    expect(formatQuantity(parseAmount('2'), null)).toBe('2');
    expect(formatQuantity(null, null)).toBe('');
  });
});

describe('formatTimerDuration', () => {
  it('shows ranges with a decimal comma', () => {
    const timer = { name: 'Schmoren', amount: numeric('2-2.5'), unit: 'Stunden', minMs: 0, maxMs: 0 };
    expect(formatTimerDuration(timer)).toBe('2–2,5 Stunden');
  });

  it('abbreviates the unit on request', () => {
    const timer = { name: 'Schmoren', amount: numeric('10-15'), unit: 'Minuten', minMs: 0, maxMs: 0 };
    expect(formatTimerDuration(timer, true)).toBe('10–15 Min.');
    expect(formatTimerDuration({ ...timer, unit: 'Tage' }, true)).toBe('10–15 Tage');
  });
});

describe('formatServings', () => {
  it('uses singular only for exactly one', () => {
    expect(formatServings(numeric('1'))).toBe('1 Portion');
    expect(formatServings(numeric('2-3'))).toBe('2–3 Portionen');
    expect(formatServings(numeric('4'))).toBe('4 Portionen');
  });
});

describe('formatIngredientsText', () => {
  const make = (name: string, amount: string | null, unit: string | null, note: string | null = null, optional = false) =>
    ({ name, amount: amount ? parseAmount(amount) : null, unit, note, optional }) as Ingredient;

  it('writes one line per ingredient', () => {
    const text = formatIngredientsText([
      make('Mehl', '250', 'g'),
      make('Salz', null, null),
      make('Paprikapulver', '1', 'EL', 'edelsüß'),
      make('Zucker', '1/2', 'TL', null, true),
    ]);
    expect(text).toBe('250 g Mehl\nSalz\n1 EL Paprikapulver (edelsüß)\n1/2 TL Zucker (optional)');
  });
});
