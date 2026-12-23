<script lang="ts">
  import { importDraft as draft } from '../app/importDraft.svelte';
  import { routeHref } from '../app/routes';
  import { settings } from '../app/settings.svelte';
  import { dropbox } from '../app/dropbox.svelte';
  import RecipeEditor from './RecipeEditor.svelte';

  /*
   * New recipe from free text: paste, let Claude convert it into the .cook format, check the preview,
   * fix the text if needed and save it to Dropbox. Our parser checks every change live.
   */

  let { online }: { online: boolean } = $props();

  const canConvert = $derived(
    online && settings.apiKey !== '' && draft.source.trim() !== '' && !draft.converting,
  );

  function discard(): void {
    if (confirm('Umgewandeltes Rezept verwerfen? Der eingefügte Text bleibt erhalten.')) {
      draft.cookText = '';
      draft.fileNameInput = '';
    }
  }
</script>

<a class="back" href={routeHref({ name: 'list' })}>← Alle Rezepte</a>
<h1>Rezept importieren</h1>

{#if settings.loaded && !settings.apiKey}
  <p class="notice">
    Für die Umwandlung braucht die App einen Claude-API-Schlüssel.
    <a href={routeHref({ name: 'settings' })}>Zu den Einstellungen</a>
  </p>
{/if}

<section class="source">
  <label for="source">Rezept als Text einfügen, z. B. aus Word, einer Notiz oder einer Website:</label>
  <textarea
    id="source"
    rows="10"
    bind:value={draft.source}
    placeholder="Titel, Zutaten, Zubereitung – so wie das Rezept vorliegt"></textarea>
  <div class="actions">
    <button class="primary" onclick={() => draft.convert()} disabled={!canConvert}>
      {draft.converting ? 'Wandle um …' : draft.cookText ? 'Erneut umwandeln' : 'Mit Claude umwandeln'}
    </button>
    <button onclick={() => draft.useManually()} disabled={!draft.source.trim() || draft.converting}>
      Ohne Claude übernehmen
    </button>
    {#if draft.status}<span class="muted">{draft.status}</span>{/if}
    {#if !online}<span class="muted">Ohne Internet ist keine Umwandlung möglich.</span>{/if}
  </div>
</section>

{#if draft.error}<p class="error">{draft.error}</p>{/if}

{#if draft.cookText}
  <section class="result">
    <h2>Ergebnis prüfen</h2>
    {#if draft.rounds === 0}
      <p class="muted">
        Der Text ist unverändert übernommen. Du kannst ihn so speichern und später beim Rezept über
        „Bearbeiten“ von Claude ins richtige Format bringen lassen.
      </p>
    {/if}
    {#if draft.rounds === 2}
      <p class="muted">Claude hat die Datei nach einer Prüfung durch die App einmal korrigiert.</p>
    {/if}
    {#if draft.notes.length > 0}
      <div class="notes">
        <strong>Hinweise von Claude</strong>
        <ul>
          {#each draft.notes as note, index (index)}<li>{note}</li>{/each}
        </ul>
      </div>
    {/if}

    <RecipeEditor bind:text={draft.cookText} fileName={draft.fileName} />

    <div class="save">
      <label for="file-name">Dateiname in Dropbox (Apps/Stirwise/rezepte/)</label>
      <input id="file-name" bind:value={draft.fileNameInput} placeholder={draft.fileName} />
      <div class="actions">
        <button
          class="primary"
          onclick={() => draft.save()}
          disabled={draft.saving || !online || !dropbox.configured}
        >
          {draft.saving ? 'Speichere …' : 'In Dropbox speichern'}
        </button>
        <button onclick={discard} disabled={draft.saving}>Verwerfen</button>
      </div>
      {#if draft.parsed.warnings.length > 0}
        <p class="muted">
          Die Datei enthält noch {draft.parsed.warnings.length === 1
            ? 'einen Formatfehler'
            : `${draft.parsed.warnings.length} Formatfehler`}. Speichern geht trotzdem; die App zeigt sie dann
          beim Rezept an.
        </p>
      {/if}
    </div>
  </section>
{/if}

<style>
  .back {
    display: inline-flex;
    align-items: center;
    min-height: 48px;
    color: var(--c-text);
    text-decoration: none;
  }

  h1 {
    margin: 0.5rem 0 1rem;
  }

  label {
    display: block;
    margin-bottom: 0.4rem;
    color: var(--c-muted);
  }

  textarea {
    width: 100%;
    font: inherit;
    font-size: max(16px, 0.9rem);
    padding: 0.75rem;
    border-radius: 12px;
    border: 2px solid var(--c-border);
    background: var(--c-field);
    color: var(--c-text);
    resize: vertical;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
    margin-top: 0.75rem;
  }

  .notice {
    padding: 0.75rem 1rem;
    border: 1px solid var(--sw-gold-text);
    border-radius: 12px;
    background: var(--sw-gold-soft);
  }

  .result {
    margin-top: 2rem;
  }

  .notes {
    margin: 1rem 0;
    padding: 0.75rem 1rem;
    border-left: 4px solid var(--sw-gold);
    background: var(--sw-surface-raised);
    border-radius: 0 12px 12px 0;
  }

  .notes ul {
    margin: 0.4rem 0 0;
  }

  .save {
    margin-top: 1.5rem;
  }

  .save input {
    width: 100%;
  }
</style>
