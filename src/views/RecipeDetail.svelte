<script lang="ts">
  import { library } from '../app/library.svelte';
  import { routeHref } from '../app/routes';
  import RecipeView from './RecipeView.svelte';

  let { id }: { id: string } = $props();

  const entry = $derived(library.find(id));
  const imageUrl = $derived(entry ? library.imageUrl(entry.fileName) : undefined);
</script>

<a class="back" href={routeHref({ name: 'list' })}>← Alle Rezepte</a>

{#if !library.loaded}
  <p class="muted">Lade Rezept …</p>
{:else if !entry}
  <p class="error">Dieses Rezept gibt es auf diesem Gerät nicht (mehr).</p>
{:else}
  {#if imageUrl}<img class="hero" src={imageUrl} alt={entry.title} />{/if}
  <RecipeView recipe={entry.recipe} title={entry.title} warnings={entry.warnings} fileName={entry.fileName}>
    {#if entry.recipe.steps.length > 0}
      <a class="start-cooking" href={routeHref({ name: 'cooking', id })}>Kochen starten</a>
    {/if}
    <a class="edit" href={routeHref({ name: 'edit', id })}>Bearbeiten</a>
  </RecipeView>
{/if}

<style>
  .back {
    display: inline-flex;
    align-items: center;
    min-height: 48px;
    color: var(--c-text);
    text-decoration: none;
  }

  .hero {
    display: block;
    width: 100%;
    max-height: 40vh;
    margin-top: 0.5rem;
    object-fit: cover;
    border-radius: 12px;
  }

  .start-cooking {
    display: inline-flex;
    align-items: center;
    min-height: 64px;
    margin: 1rem 0.75rem 0 0;
    padding: 0 1.5rem;
    border-radius: 12px;
    border: 2px solid var(--c-primary-border);
    background: var(--sw-gold);
    color: var(--sw-ink);
    font-size: 1.2rem;
    font-weight: 600;
    text-decoration: none;
  }

  .edit {
    display: inline-flex;
    align-items: center;
    min-height: 64px;
    margin: 1rem 0 0;
    padding: 0 1.25rem;
    border-radius: 12px;
    border: 2px solid var(--c-border);
    background: var(--c-button);
    color: var(--c-text);
    font-weight: 600;
    text-decoration: none;
  }

  .start-cooking:hover {
    background: var(--sw-gold-hover);
  }

  .edit:hover {
    background: var(--c-button-hover);
  }
</style>
