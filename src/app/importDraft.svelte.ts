import { importNotes } from '../lib/import/cookPrompt';
import { parseRecipe } from '../lib/recipe/parser';
import { normalizeRecipeFileName, recipeFileName } from '../lib/recipes/fileName';
import { dropbox } from './dropbox.svelte';
import { library } from './library.svelte';
import { routeHref } from './routes';
import { settings } from './settings.svelte';

/**
 * The recipe being imported: source text, the .cook text from Claude (editable) and the save to Dropbox.
 * Kept outside the view, so leaving the page (e.g. to enter the API key) does not lose the work.
 */
class ImportDraft {
  source = $state('');
  cookText = $state('');
  /** File name typed by the user; empty means "derive from the title". */
  fileNameInput = $state('');
  converting = $state(false);
  saving = $state(false);
  status = $state('');
  error = $state('');
  /** 2 when Claude needed a correction round. */
  rounds = $state(0);

  readonly parsed = $derived(parseRecipe(this.cookText));
  readonly notes = $derived(importNotes(this.cookText));
  readonly fileName = $derived(
    this.fileNameInput.trim()
      ? normalizeRecipeFileName(this.fileNameInput)
      : recipeFileName(this.parsed.recipe.metadata.title ?? firstLine(this.cookText)),
  );

  /**
   * Takes the pasted text as it is, without Claude. It may not follow the .cook format yet;
   * it can be saved anyway and converted later (edit page, "Mit Claude ändern").
   */
  useManually(): void {
    if (!this.source.trim()) return;
    this.cookText = this.source;
    this.rounds = 0;
    this.error = '';
    this.fileNameInput = '';
  }

  async convert(): Promise<void> {
    if (this.converting || !this.source.trim()) return;
    this.converting = true;
    this.error = '';
    try {
      // Loaded on demand: the Anthropic SDK is only needed here.
      const { convertRecipe } = await import('../lib/import/claudeImport');
      const result = await convertRecipe({
        apiKey: settings.apiKey,
        model: settings.model,
        sourceText: this.source,
        onProgress: (status) => (this.status = status),
      });
      this.cookText = result.cookText;
      this.rounds = result.rounds;
      this.fileNameInput = '';
    } catch (error) {
      this.error = message(error);
    } finally {
      this.converting = false;
      this.status = '';
    }
  }

  async save(): Promise<void> {
    if (this.saving || !this.cookText.trim()) return;
    this.saving = true;
    this.error = '';
    try {
      const file = await dropbox.files().saveNewRecipeFile(this.fileName, this.cookText);
      await library.addSaved({
        id: file.id,
        fileName: file.name,
        rev: file.rev,
        text: this.cookText,
      });
      this.reset();
      location.hash = routeHref({ name: 'recipe', id: file.id });
    } catch (error) {
      this.error = message(error);
    } finally {
      this.saving = false;
    }
  }

  reset(): void {
    this.source = '';
    this.cookText = '';
    this.fileNameInput = '';
    this.error = '';
    this.rounds = 0;
  }
}

function firstLine(text: string): string {
  const line = text.split('\n').find((l) => l.trim() !== '' && l.trim() !== '---') ?? '';
  return line.replace(/^\s*(title:|[#=>]+)\s*/i, '').trim();
}

function message(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export const importDraft = new ImportDraft();
