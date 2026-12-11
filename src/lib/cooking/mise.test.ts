import GULASCH from '../../../docs/beispiele/Rindergulasch.cook?raw';
import { describe, expect, it } from 'vitest';
import { parseRecipe } from '../recipe/parser';
import { hasMiseEnPlace, miseAnnouncement, miseEnPlace } from './mise';

const WITH_PREP = `---
title: Test
---

> Allgemeiner Tipp.

= Mise en place

Die @Schalotten{300%g} fein würfeln, #Schmortopf{} bereitstellen und den Ofen auf 180 Grad vorheizen.

> Messer vorher schärfen.

= Braten

Die Schalotten in der Pfanne braten. @Salz{} dazugeben.
`;

describe('miseEnPlace', () => {
  it('falls back to ingredients and cookware of all steps', () => {
    const { recipe } = parseRecipe(GULASCH);
    const mise = miseEnPlace(recipe);
    expect(mise.kind).toBe('ingredients');
    if (mise.kind !== 'ingredients') return;
    expect(mise.ingredients).toBe(recipe.ingredients);
    expect(mise.cookware.map((item) => item.name)).toEqual(['Schmortopf']);
    expect(hasMiseEnPlace(recipe)).toBe(true);
  });

  it('uses the own block when present', () => {
    const { recipe } = parseRecipe(WITH_PREP);
    const mise = miseEnPlace(recipe);
    expect(mise.kind).toBe('prep');
    expect(recipe.steps).toHaveLength(1);
    expect(recipe.tips).toEqual(['Allgemeiner Tipp.']);
  });
});

describe('miseAnnouncement', () => {
  it('reads the own block with its tips', () => {
    const { recipe } = parseRecipe(WITH_PREP);
    expect(miseAnnouncement(recipe)).toBe(
      'Mise en place. Die Schalotten fein würfeln, Schmortopf bereitstellen und den Ofen auf 180 Grad vorheizen. Tipp: Messer vorher schärfen.',
    );
  });

  it('reads the ingredient list as fallback', () => {
    const { recipe } = parseRecipe(GULASCH);
    const text = miseAnnouncement(recipe);
    expect(text).toMatch(/^Mise en place\. Lege bereit: 500 Gramm Rindergulasch; /);
    expect(text).toMatch(/Geräte: Schmortopf\.$/);
  });
});
