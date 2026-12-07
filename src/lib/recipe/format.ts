import type { Amount, Ingredient, NumericAmount, TimerSpec } from './types';

/**
 * Display formatting: decimal comma, en dash for ranges ("300–350 g", "2–2,5 Stunden").
 * Amounts are shown as written in the file; scaling to other servings comes in phase 4.
 */

export function formatNumericAmount(amount: NumericAmount): string {
  return amount.source.replace(/\s+/g, '').replace(/\./g, ',').replace('-', '–');
}

export function formatAmount(amount: Amount | null): string {
  if (!amount) return '';
  return amount.kind === 'numeric' ? formatNumericAmount(amount) : amount.text;
}

/** Amount and unit, e.g. "300–350 g", "1/2 TL", "2", "etwas"; empty when the ingredient has no amount. */
export function formatQuantity(amount: Amount | null, unit: string | null): string {
  return [formatAmount(amount), unit ?? ''].filter((part) => part !== '').join(' ');
}

export function formatIngredientQuantity(ingredient: Ingredient): string {
  return formatQuantity(ingredient.amount, ingredient.unit);
}

const SHORT_TIME_UNITS: Record<string, string> = {
  sekunde: 'Sek.',
  sekunden: 'Sek.',
  minute: 'Min.',
  minuten: 'Min.',
  stunde: 'Std.',
  stunden: 'Std.',
};

/** "2–2,5 Stunden"; with `short` "2–2,5 Std." for tight spots such as the timer offer. */
export function formatTimerDuration(timer: TimerSpec, short = false): string {
  const unit = (short && SHORT_TIME_UNITS[timer.unit.toLowerCase()]) || timer.unit;
  return `${formatNumericAmount(timer.amount)} ${unit}`;
}

/** Servings as text: "2–3 Portionen", "1 Portion". */
export function formatServings(servings: NumericAmount): string {
  const single = servings.min === servings.max && servings.min === 1;
  return `${formatNumericAmount(servings)} ${single ? 'Portion' : 'Portionen'}`;
}

/** Ingredient list as plain text, one line per ingredient ("250 g Mehl", "Salz", "1 TL Zucker (optional)"), for the clipboard. */
export function formatIngredientsText(ingredients: readonly Ingredient[]): string {
  return ingredients
    .map((ingredient) => {
      const parts = [formatIngredientQuantity(ingredient), ingredient.name];
      const extras = [ingredient.note, ingredient.optional ? 'optional' : null].filter(
        (part): part is string => !!part && !(part === 'optional' && ingredient.note === 'optional'),
      );
      const line = parts.filter((part) => part !== '').join(' ');
      return extras.length > 0 ? `${line} (${extras.join(', ')})` : line;
    })
    .join('\n');
}
