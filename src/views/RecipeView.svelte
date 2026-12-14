<script lang="ts">
  import type { Snippet } from 'svelte';
  import { formatIngredientQuantity, formatIngredientsText, formatServings } from '../lib/recipe/format';
  import type { ParseWarning, Recipe } from '../lib/recipe/types';
  import StepText from './StepText.svelte';

  /** A recipe as overview: header, format problems, tips, ingredients and steps. Used by the detail view and the import preview. */
  let {
    recipe,
    title,
    warnings,
    fileName,
    children,
  }: {
    recipe: Recipe;
    title: string;
    warnings: readonly ParseWarning[];
    fileName: string;
    children?: Snippet;
  } = $props();

  const cookware = $derived([
    ...new Set(recipe.steps.flatMap((step) => step.cookware.map((item) => item.name))),
  ]);

  let copyState = $state<'idle' | 'copied' | 'failed'>('idle');
  let copyTimeout: ReturnType<typeof setTimeout> | undefined;

  async function copyIngredients() {
    try {
      await navigator.clipboard.writeText(formatIngredientsText(recipe.ingredients));
      copyState = 'copied';
    } catch {
      copyState = 'failed';
    }
    clearTimeout(copyTimeout);
    copyTimeout = setTimeout(() => (copyState = 'idle'), 2500);
  }
</script>

<article>
  <header>
    <h1>{title}</h1>
    <p class="muted">
      {#if recipe.metadata.servings}{formatServings(recipe.metadata.servings)}{/if}
      {#if recipe.metadata.servings && recipe.metadata.tags.length > 0}·{/if}
      {recipe.metadata.tags.join(' · ')}
    </p>
    {#if recipe.metadata.source}<p class="muted">Quelle: {recipe.metadata.source}</p>{/if}
    {@render children?.()}
  </header>

  {#if warnings.length > 0}
    <details class="warnings">
      <summary>{warnings.length} Formatfehler in {fileName}</summary>
      <ul>
        {#each warnings as warning, index (index)}
          <li>Zeile {warning.line}: {warning.message}</li>
        {/each}
      </ul>
    </details>
  {/if}

  {#each recipe.tips as tip, index (index)}
    <aside class="tip">{tip}</aside>
  {/each}

  <section class="card">
    <h2>Zutaten</h2>
    <table class="ingredients">
      <tbody>
        {#each recipe.ingredients as ingredient, index (index)}
          <tr class:optional={ingredient.optional}>
            <td class="quantity">{formatIngredientQuantity(ingredient)}</td>
            <td>
              {ingredient.name}
              {#if ingredient.note}<span class="muted">({ingredient.note})</span>{/if}
              {#if ingredient.optional}<span class="optional-label">optional</span>{/if}
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
    {#if recipe.ingredients.length > 0}
      <button type="button" class="copy" onclick={copyIngredients}>
        {copyState === 'copied'
          ? 'Kopiert ✓'
          : copyState === 'failed'
            ? 'Kopieren nicht möglich'
            : 'Zutaten kopieren'}
      </button>
    {/if}
    {#if cookware.length > 0}
      <p class="muted">Geräte: {cookware.join(', ')}</p>
    {/if}
  </section>

  {#if recipe.prep}
    <section class="card">
      <h2>Mise en place</h2>
      <StepText step={recipe.prep} />
      {#each recipe.prep.tips as tip, tipIndex (tipIndex)}
        <aside class="tip">{tip}</aside>
      {/each}
    </section>
  {/if}

  <section>
    <h2>Zubereitung</h2>
    <ol class="steps" role="list">
      {#each recipe.steps as step, index (index)}
        <li class="card">
          {#if step.title}<h3>{step.title}</h3>{/if}
          <StepText {step} />
          {#each step.tips as tip, tipIndex (tipIndex)}
            <aside class="tip">{tip}</aside>
          {/each}
        </li>
      {/each}
    </ol>
  </section>
</article>

<style>
  h1 {
    margin: 0.5rem 0 0.25rem;
    font-size: 2rem;
  }

  header p {
    margin: 0;
  }

  /* Ingredients, mise en place and every step sit on their own lighter card with a frame. */
  .card {
    margin: 1.5rem 0;
    padding: 1rem 1.25rem;
    border: 1px solid var(--sw-divider);
    border-radius: 20px;
    background: var(--sw-surface);
    box-shadow: var(--sw-shadow);
  }

  .card h2 {
    margin: 0 0 0.75rem;
  }

  .card > :global(:last-child) {
    margin-bottom: 0;
  }

  .tip {
    margin: 1rem 0;
    padding: 0.75rem 1rem;
    border-left: 4px solid var(--sw-gold);
    background: var(--sw-surface-raised);
    border-radius: 0 12px 12px 0;
  }

  .ingredients {
    border-collapse: collapse;
  }

  .ingredients td {
    padding: 0.35rem 0.75rem 0.35rem 0;
    vertical-align: top;
  }

  .quantity {
    text-align: right;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }

  tr.optional {
    color: var(--c-muted);
    font-style: italic;
  }

  .optional-label {
    font-size: 0.75rem;
    border: 1px solid var(--c-muted);
    border-radius: 6px;
    padding: 0 0.3rem;
    margin-left: 0.3rem;
  }

  .copy {
    margin: 0.5rem 0;
    min-height: 44px;
  }

  .steps {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 1rem;
    counter-reset: step;
  }

  /* Each step its own card; the number sits in a dark circle on the left. */
  .steps li {
    position: relative;
    margin: 0;
    padding-left: 3.75rem;
    counter-increment: step;
  }

  .steps li::before {
    content: counter(step);
    position: absolute;
    left: 1rem;
    top: 1rem;
    width: 2rem;
    height: 2rem;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: var(--sw-dark);
    color: var(--sw-on-dark);
    font-weight: 700;
    font-size: 0.9rem;
  }

  @media (max-width: 600px) {
    .card {
      padding: 0.75rem 1rem;
    }

    .steps li {
      padding-left: 3.25rem;
    }

    .steps li::before {
      left: 0.75rem;
      top: 0.75rem;
    }
  }

  .steps h3 {
    margin: 0 0 0.25rem;
    font-size: 1.15rem;
  }

  .warnings {
    margin: 1rem 0;
    padding: 0.5rem 1rem;
    border: 2px solid var(--sw-error);
    border-radius: 12px;
    background: var(--sw-error-bg);
  }

  .warnings summary {
    cursor: pointer;
    color: var(--sw-error);
  }
</style>
