<script lang="ts">
  import { untrack } from 'svelte';
  import { library } from '../app/library.svelte';
  import { routeHref } from '../app/routes';
  import { settings } from '../app/settings.svelte';
  import { dropbox } from '../app/dropbox.svelte';
  import { FOLDER_LABEL } from '../lib/dropbox/stirwiseFolder';
  import { normalizeRecipeFileName } from '../lib/recipes/fileName';
  import ImagePicker from './ImagePicker.svelte';
  import RecipeEditor from './RecipeEditor.svelte';

  /**
   * Edits an existing recipe: the .cook text next to the live preview, saved back into the same Dropbox file.
   * Changes can also be described in words and applied by Claude; the result lands in the editor for review.
   * Below: the recipe's picture, then rename or delete the file (the picture goes along).
   */

  let { id, online }: { id: string; online: boolean } = $props();

  const entry = $derived(library.find(id));
  let text = $state('');
  let loadedFor = $state<string | null>(null);
  let busy = $state<'' | 'save' | 'claude' | 'rename' | 'delete'>('');
  let error = $state('');

  let instruction = $state('');
  let claudeStatus = $state('');
  /** Text before Claude's last change, for "Rückgängig". */
  let beforeClaude = $state<string | null>(null);

  let newName = $state('');

  // Take the text once per recipe; later syncs must not overwrite what is being edited.
  $effect(() => {
    const current = entry;
    if (current && untrack(() => loadedFor) !== current.id) {
      text = current.text;
      newName = current.fileName;
      loadedFor = current.id;
    }
  });

  const changed = $derived(entry !== undefined && text !== entry.text);
  const normalizedName = $derived(newName.trim() ? normalizeRecipeFileName(newName) : '');
  const canUseClaude = $derived(online && settings.apiKey !== '' && instruction.trim() !== '' && !busy);

  async function run(kind: typeof busy, action: () => Promise<void>): Promise<void> {
    if (busy) return;
    busy = kind;
    error = '';
    try {
      await action();
    } catch (caught) {
      error = caught instanceof Error ? caught.message : String(caught);
    } finally {
      busy = '';
      claudeStatus = '';
    }
  }

  function save(): Promise<void> {
    return run('save', async () => {
      if (!entry) return;
      const file = await dropbox.files().updateRecipeFile(entry.id, text, entry.rev);
      await library.addSaved({ id: file.id, fileName: file.name, rev: file.rev, text });
      location.hash = routeHref({ name: 'recipe', id: entry.id });
    });
  }

  function askClaude(): Promise<void> {
    return run('claude', async () => {
      const { reviseRecipe } = await import('../lib/import/claudeImport');
      const result = await reviseRecipe({
        apiKey: settings.apiKey,
        model: settings.model,
        cookText: text,
        instruction,
        onProgress: (status) => (claudeStatus = status),
      });
      beforeClaude = text;
      text = result.cookText;
      instruction = '';
    });
  }

  function undoClaude(): void {
    if (beforeClaude === null) return;
    text = beforeClaude;
    beforeClaude = null;
  }

  function rename(): Promise<void> {
    return run('rename', async () => {
      if (!entry || !normalizedName || normalizedName === entry.fileName) return;
      const oldName = entry.fileName;
      const folder = dropbox.files();
      const file = await folder.renameRecipeFile(entry.id, normalizedName);
      await library.picturesRenamed(await folder.renameRecipeImages(oldName, file.name));
      // The cache keeps the saved text; unsaved edits in the editor stay untouched.
      await library.addSaved({
        id: file.id,
        fileName: file.name,
        rev: file.rev,
        text: entry.text,
      });
      newName = file.name;
    });
  }

  function remove(): Promise<void> {
    if (!entry) return Promise.resolve();
    const question = `Rezept „${entry.title}“ löschen? Die Datei wird in der Dropbox gelöscht und lässt sich dort unter „Gelöschte Dateien“ wiederherstellen.`;
    if (!confirm(question)) return Promise.resolve();
    const recipeFileName = entry.fileName;
    return run('delete', async () => {
      const folder = dropbox.files();
      await folder.deleteRecipeFile(id);
      await library.picturesRemoved(await folder.deleteRecipeImages(recipeFileName));
      await library.removeLocal(id);
      location.hash = routeHref({ name: 'list' });
    });
  }

  function cancel(): void {
    if (!changed || confirm('Änderungen verwerfen?')) location.hash = routeHref({ name: 'recipe', id });
  }
</script>

<a class="back" href={routeHref({ name: 'recipe', id })}>← Zum Rezept</a>

{#if !library.loaded}
  <p class="muted">Lade Rezept …</p>
{:else if !entry}
  <p class="error">Dieses Rezept gibt es auf diesem Gerät nicht (mehr).</p>
{:else}
  <h1>Bearbeiten: {entry.title}</h1>
  <p class="muted">Datei in Dropbox: {FOLDER_LABEL}/rezepte/{entry.fileName}</p>

  <ImagePicker fileName={entry.fileName} title={entry.title} {online} />

  <section class="claude">
    <label for="instruction">Änderung beschreiben, Claude setzt sie um:</label>
    <div class="row">
      <input
        id="instruction"
        bind:value={instruction}
        placeholder="z. B. Für 4 Personen statt 2 · Sahne durch Crème fraîche ersetzen"
        onkeydown={(event) => {
          if (event.key === 'Enter' && canUseClaude) void askClaude();
        }}
      />
      <button class="primary" onclick={askClaude} disabled={!canUseClaude}>
        {busy === 'claude' ? 'Ändere …' : 'Mit Claude ändern'}
      </button>
    </div>
    <div class="row">
      <button
        onclick={() => {
          instruction =
            'Bring das Rezept ins korrekte Format (Metadaten, Schritte, Zutaten, Timer). Inhalt nicht ändern.';
        }}
        disabled={!!busy}
      >
        Ins korrekte Format bringen
      </button>
    </div>
    {#if claudeStatus}<p class="muted">{claudeStatus}</p>{/if}
    {#if settings.loaded && !settings.apiKey}
      <p class="muted">
        Dafür braucht die App einen Claude-API-Schlüssel: <a href={routeHref({ name: 'settings' })}>
          Einstellungen
        </a>
      </p>
    {/if}
    {#if beforeClaude !== null}
      <p class="notice">
        Claude hat das Rezept geändert. Bitte prüfen und dann speichern.
        <button onclick={undoClaude}>Rückgängig</button>
      </p>
    {/if}
  </section>

  <RecipeEditor bind:text fileName={entry.fileName} />

  {#if error}<p class="error">{error}</p>{/if}
  <div class="row actions">
    <button class="primary" onclick={save} disabled={!changed || !!busy || !online || !dropbox.configured}>
      {busy === 'save' ? 'Speichere …' : 'In Dropbox speichern'}
    </button>
    <button onclick={cancel} disabled={!!busy}>Abbrechen</button>
    {#if !online}<span class="muted">Ohne Internet kann nicht gespeichert werden.</span>{/if}
  </div>

  <section class="file">
    <h2>Datei</h2>
    <label for="file-name">Dateiname in Dropbox</label>
    <div class="row">
      <input id="file-name" bind:value={newName} spellcheck="false" />
      <button
        onclick={rename}
        disabled={!!busy || !online || !normalizedName || normalizedName === entry.fileName}
      >
        {busy === 'rename' ? 'Benenne um …' : 'Umbenennen'}
      </button>
    </div>
    {#if normalizedName && normalizedName !== newName.trim() && normalizedName !== entry.fileName}
      <p class="muted">Wird gespeichert als: {normalizedName}</p>
    {/if}
    <div class="row">
      <button class="danger" onclick={remove} disabled={!!busy || !online}>
        {busy === 'delete' ? 'Lösche …' : 'Rezept löschen'}
      </button>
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
    margin: 0.5rem 0 0.25rem;
  }

  label {
    display: block;
    margin: 1rem 0 0.4rem;
    color: var(--c-muted);
  }

  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
  }

  .row input {
    flex: 1 1 20rem;
  }

  .claude {
    margin-bottom: 1.5rem;
  }

  .notice {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1rem;
    padding: 0.5rem 1rem;
    border: 1px solid var(--sw-gold-text);
    border-radius: 12px;
    background: var(--sw-gold-soft);
  }

  .actions {
    margin-top: 1.5rem;
  }

  .file {
    margin-top: 3rem;
    padding-top: 1rem;
    border-top: 1px solid var(--c-divider);
  }

  .file .row + .row {
    margin-top: 1.5rem;
  }
</style>
