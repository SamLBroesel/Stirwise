<script lang="ts">
  import { library } from '../app/library.svelte';
  import { routeHref } from '../app/routes';
  import { dropbox } from '../app/dropbox.svelte';
  import { FOLDER_LABEL } from '../lib/dropbox/stirwiseFolder';
  import { timers } from '../app/timers.svelte';
  import Icon from './Icon.svelte';
  import Logo from './Logo.svelte';
  import RecipeImage from './RecipeImage.svelte';
  import { allTags, filterCatalog } from '../lib/recipes/catalog';
  import { formatSyncAge, isSyncStale } from '../lib/recipes/syncAge';

  let query = $state('');
  let selectedTags = $state<string[]>([]);

  const tags = $derived(allTags(library.entries));
  const visible = $derived(filterCatalog(library.entries, query, selectedTags));
  // timers.now ticks every second, so the age stays current.
  const stale = $derived(dropbox.connected && isSyncStale(library.lastSync, timers.now));

  function toggleTag(tag: string): void {
    selectedTags = selectedTags.includes(tag)
      ? selectedTags.filter((t) => t !== tag)
      : [...selectedTags, tag];
  }

  function syncSummary(): string {
    const report = library.lastReport;
    if (!report) return '';
    const changes = report.added + report.updated + report.removed;
    if (changes === 0) return 'Keine Änderungen.';
    return [
      report.added ? `${report.added} neu` : '',
      report.updated ? `${report.updated} geändert` : '',
      report.removed ? `${report.removed} entfernt` : '',
    ]
      .filter(Boolean)
      .join(', ');
  }
</script>

<section class="toolbar">
  <input type="search" placeholder="Suchen: Titel oder Zutat" bind:value={query} aria-label="Suchen" />
  <button
    class:primary={stale}
    onclick={() => library.sync()}
    disabled={library.syncing || !dropbox.configured}
  >
    {library.syncing
      ? 'Gleiche ab …'
      : dropbox.connected
        ? 'Mit Dropbox abgleichen'
        : 'Mit Dropbox verbinden'}
  </button>
</section>

<p class="status" class:muted={!stale} class:stale>
  {#if library.lastSync}Zuletzt abgeglichen {formatSyncAge(library.lastSync, timers.now)}. {syncSummary()}{:else}Noch
    nicht mit Dropbox abgeglichen.{/if}
  {#if stale && library.lastSync}Bitte abgleichen, damit neue Rezepte auf dem Tablet sind.{/if}
</p>
{#if dropbox.error}<p class="error">{dropbox.error}</p>{/if}
{#if library.error}<p class="error">{library.error}</p>{/if}

{#if tags.length > 0}
  <div class="tags" role="group" aria-label="Nach Tags filtern">
    {#each tags as tag (tag)}
      <button class="tag" class:selected={selectedTags.includes(tag)} onclick={() => toggleTag(tag)}>
        {tag}
      </button>
    {/each}
  </div>
{/if}

{#if !library.loaded}
  <p class="muted">Lade Rezepte …</p>
{:else if library.entries.length === 0}
  <div class="welcome">
    <Logo label="Stirwise" />
    <p class="hello">Meet Stirwise. Your kitchen buddy.</p>
    <p class="empty">
      Noch keine Rezepte auf diesem Gerät. „Mit Dropbox abgleichen“ lädt die Rezepte aus
      <code>{FOLDER_LABEL}/rezepte/</code> deiner Dropbox, „+ Rezept“ legt ein neues an.
    </p>
  </div>
{:else if visible.length === 0}
  <p class="empty">Kein Rezept passt zu Suche und Filter.</p>
{:else}
  <ul class="recipes">
    {#each visible as entry (entry.id)}
      <li>
        <a href={routeHref({ name: 'recipe', id: entry.id })}>
          <span class="thumb"><RecipeImage url={library.imageUrl(entry.fileName)} /></span>
          <span class="text">
            <span class="title">{entry.title}</span>
            {#if entry.recipe.metadata.tags.length > 0}
              <span class="muted">{entry.recipe.metadata.tags.join(' · ')}</span>
            {/if}
          </span>
          {#if entry.warnings.length > 0}
            <span class="warning-badge" title="Das Rezept enthält Formatfehler">!</span>
          {/if}
        </a>
        <a
          class="edit"
          href={routeHref({ name: 'edit', id: entry.id })}
          aria-label={`${entry.title} bearbeiten`}
          title="Bearbeiten"
        >
          <Icon name="edit" />
        </a>
      </li>
    {/each}
  </ul>
{/if}

<style>
  .toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
  }

  .toolbar input {
    flex: 1 1 16rem;
  }

  .status {
    margin: 0.5rem 0;
    font-size: 0.85rem;
  }

  .status.stale {
    color: var(--sw-warning);
  }

  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin: 1rem 0;
  }

  .tag {
    min-height: 48px;
    border-color: var(--c-border);
    border-radius: 999px;
    background: var(--sw-surface);
    color: var(--sw-ink);
    font-weight: 400;
  }

  /* Selected: light gold with brown text, plus a check mark so it does not rely on color alone. */
  .tag.selected {
    background: var(--sw-dark);
    border-color: var(--sw-dark);
    color: var(--sw-on-dark);
    font-weight: 600;
  }

  .tag.selected::before {
    content: '✓ ';
  }

  .recipes {
    list-style: none;
    padding: 0;
    display: grid;
    gap: 0.5rem;
  }

  .recipes li {
    display: flex;
    gap: 0.5rem;
  }

  .recipes a:first-child {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 1rem;
    min-height: 64px;
    padding: 0.5rem 1rem 0.5rem 0.5rem;
    border-radius: 12px;
    border: 1px solid var(--sw-divider);
    background: var(--sw-surface);
    box-shadow: var(--sw-shadow);
    color: var(--sw-ink);
    text-decoration: none;
    transition: box-shadow 160ms;
  }

  .recipes a:first-child:hover,
  .edit:hover {
    box-shadow: var(--sw-shadow-raised);
  }

  .thumb {
    flex: none;
    width: 112px;
    height: 84px;
    border-radius: 8px;
    overflow: hidden;
  }

  .text {
    flex: 1;
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.25rem 1rem;
  }

  .edit {
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 64px;
    border-radius: 12px;
    border: 1px solid var(--sw-divider);
    background: var(--sw-surface);
    box-shadow: var(--sw-shadow);
    color: var(--sw-ink);
    font-size: 1.1rem;
  }

  .title {
    font-size: 1.2rem;
    font-weight: 600;
  }

  .warning-badge {
    margin-left: auto;
    color: var(--sw-warning);
    background: var(--sw-warning-bg);
    border: 1px solid var(--sw-warning);
    border-radius: 999px;
    width: 1.6rem;
    text-align: center;
    font-weight: 700;
  }

  /* Phones: smaller picture and edit button leave room for the title. */
  @media (max-width: 480px) {
    .recipes a:first-child {
      gap: 0.75rem;
      padding-right: 0.75rem;
    }

    .thumb {
      width: 72px;
      height: 54px;
    }

    .edit {
      width: 48px;
    }

    .title {
      font-size: 1.1rem;
    }
  }

  .empty {
    margin-top: 2rem;
    color: var(--c-muted);
  }

  .welcome {
    margin-top: 3rem;
    text-align: center;
    font-size: 6rem;
  }

  .welcome :global(.logo) {
    margin: 0 auto;
  }

  .welcome .hello {
    margin: 1.5rem 0 0;
    font-size: 1.5rem;
    font-weight: 600;
  }

  .welcome .empty {
    margin-top: 0.75rem;
    font-size: 1rem;
  }
</style>
