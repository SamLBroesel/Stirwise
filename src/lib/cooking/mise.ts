import type { Cookware, Ingredient, Recipe, Step } from '../recipe/types';
import { spokenIngredient, spokenStepText } from './spoken';

/**
 * Mise en place: everything to prepare before cooking starts. The recipe can bring its own block
 * ("= Mise en place"); without one, the ingredient list and the cookware of all steps are the fallback.
 * Pure functions, unit-testable.
 */

export type MiseEnPlace =
  | { kind: 'prep'; step: Step }
  | { kind: 'ingredients'; ingredients: Ingredient[]; cookware: Cookware[] };

export function miseEnPlace(recipe: Recipe): MiseEnPlace {
  if (recipe.prep) return { kind: 'prep', step: recipe.prep };
  const names = new Set<string>();
  const cookware: Cookware[] = [];
  for (const item of recipe.steps.flatMap((step) => step.cookware)) {
    const key = item.name.toLowerCase();
    if (names.has(key)) continue;
    names.add(key);
    cookware.push(item);
  }
  return { kind: 'ingredients', ingredients: recipe.ingredients, cookware };
}

/** True if there is anything to show; a recipe without prep block and without ingredients has nothing. */
export function hasMiseEnPlace(recipe: Recipe): boolean {
  return recipe.prep !== null || recipe.ingredients.length > 0;
}

/** "Mise en place. <prep text>" or "Mise en place. Bereitlege: …; Geräte: …." */
export function miseAnnouncement(recipe: Recipe): string {
  const mise = miseEnPlace(recipe);
  if (mise.kind === 'prep') {
    return ['Mise en place.', spokenStepText(mise.step), ...mise.step.tips.map((tip) => `Tipp: ${tip}`)].join(
      ' ',
    );
  }
  const parts = ['Mise en place.'];
  if (mise.ingredients.length > 0) {
    parts.push(`Lege bereit: ${mise.ingredients.map(spokenIngredient).join('; ')}.`);
  }
  if (mise.cookware.length > 0) {
    parts.push(`Geräte: ${mise.cookware.map((item) => item.name).join(', ')}.`);
  }
  return parts.join(' ');
}
