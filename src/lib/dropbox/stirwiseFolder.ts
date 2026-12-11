import type { ImageSource, RemoteImageFile } from '../images/imageSync';
import { imageFileNameFor, imagesOfRecipe, renamedImageName } from '../images/recipeImage';
import type { RecipeSource, RemoteRecipeFile } from '../recipes/sync';
import { DropboxError, type DropboxClient, type DropboxMetadata } from './api';
import { DropboxAuthError } from './auth';

/**
 * The app's files in Dropbox. The Dropbox app has "App folder" access, so the app sees only its own folder
 * "Apps/Stirwise" and nothing else; paths below are relative to it. Recipes are .cook files in "rezepte",
 * pictures in "bilder", one per recipe, matched by name. Dropbox stays the source of truth.
 */

export const FOLDER_LABEL = 'Apps/Stirwise';
const RECIPE_FOLDER = '/rezepte';
const IMAGE_FOLDER = '/bilder';

/** The calls this module needs; the real client or a fake in tests. */
export type DropboxFilesApi = Pick<
  DropboxClient,
  'listFolder' | 'downloadText' | 'downloadBlob' | 'upload' | 'move' | 'delete' | 'getMetadata'
>;

export interface SavedPicture {
  file: RemoteImageFile;
  /** Ids of older pictures of the same recipe (other extension) that were deleted. */
  deletedIds: string[];
}

export class StirwiseFolder implements RecipeSource, ImageSource {
  constructor(private readonly api: DropboxFilesApi) {}

  listRecipeFiles(): Promise<RemoteRecipeFile[]> {
    return friendly(async () => {
      try {
        return files(await this.api.listFolder(RECIPE_FOLDER)).map(toRecipeFile);
      } catch (error) {
        if (isKind(error, 'not-found')) {
          throw new Error(`Ordner „${FOLDER_LABEL}/rezepte“ in der Dropbox nicht gefunden.`, {
            cause: error,
          });
        }
        throw error;
      }
    });
  }

  readText(id: string): Promise<string> {
    return friendly(() => this.api.downloadText(id));
  }

  /** Empty while the picture folder does not exist yet (it is created with the first saved picture). */
  listImageFiles(): Promise<RemoteImageFile[]> {
    return friendly(() => this.pictures());
  }

  readBlob(id: string): Promise<Blob> {
    return friendly(() => this.api.downloadBlob(id));
  }

  /** Saves a new recipe into "rezepte". Never overwrites: an existing name is an error. */
  saveNewRecipeFile(fileName: string, text: string): Promise<RemoteRecipeFile> {
    return friendly(async () => {
      try {
        return toRecipeFile(await this.api.upload(`${RECIPE_FOLDER}/${fileName}`, text, { '.tag': 'add' }));
      } catch (error) {
        if (isKind(error, 'conflict')) throw alreadyExists(fileName);
        throw error;
      }
    });
  }

  /**
   * Overwrites a recipe with edited text, but only if it is still the version the local copy came from
   * (`expectedRev`); if it was changed meanwhile (e.g. on the PC), nothing is lost silently.
   */
  updateRecipeFile(id: string, text: string, expectedRev: string): Promise<RemoteRecipeFile> {
    return friendly(async () => {
      requireDropboxId(id, expectedRev);
      let current: DropboxMetadata;
      try {
        current = await this.api.getMetadata(id);
      } catch (error) {
        if (isKind(error, 'not-found')) {
          throw new Error('Das Rezept gibt es in der Dropbox nicht mehr. Bitte erst abgleichen.', {
            cause: error,
          });
        }
        throw error;
      }
      try {
        const path = current.path_display ?? current.path_lower ?? id;
        return toRecipeFile(await this.api.upload(path, text, { '.tag': 'update', update: expectedRev }));
      } catch (error) {
        if (isKind(error, 'conflict')) {
          throw new Error(
            'Das Rezept wurde inzwischen in der Dropbox geändert. Bitte erst abgleichen und dann erneut bearbeiten.',
            { cause: error },
          );
        }
        throw error;
      }
    });
  }

  /** Renames a recipe; refuses if another file already has that name. */
  renameRecipeFile(id: string, newName: string): Promise<RemoteRecipeFile> {
    return friendly(async () => {
      requireDropboxId(id);
      try {
        return toRecipeFile(await this.api.move(id, `${RECIPE_FOLDER}/${newName}`));
      } catch (error) {
        if (isKind(error, 'conflict')) throw alreadyExists(newName);
        throw error;
      }
    });
  }

  /** Deletes a recipe; Dropbox keeps it restorable under "Gelöschte Dateien". */
  deleteRecipeFile(id: string): Promise<void> {
    return friendly(async () => {
      requireDropboxId(id);
      await this.api.delete(id);
    });
  }

  /**
   * Saves the picture of a recipe as "bilder/<recipe name>.jpg", replacing an existing one. Pictures of the
   * same recipe with another extension are deleted, so exactly one remains.
   */
  saveRecipeImage(recipeFileName: string, jpeg: Blob): Promise<SavedPicture> {
    return friendly(async () => {
      const name = imageFileNameFor(recipeFileName);
      const existing = imagesOfRecipe(await this.pictures(), recipeFileName);
      const file = toImageFile(
        await this.api.upload(`${IMAGE_FOLDER}/${name}`, jpeg, { '.tag': 'overwrite' }),
      );
      const others = existing.filter(
        (other) => other.id !== file.id && other.name.toLowerCase() !== file.name.toLowerCase(),
      );
      for (const other of others) await this.api.delete(other.id);
      return { file, deletedIds: existing.filter((other) => other.id !== file.id).map((other) => other.id) };
    });
  }

  /** Deletes all pictures of a recipe; returns their ids. */
  deleteRecipeImages(recipeFileName: string): Promise<string[]> {
    return friendly(async () => {
      const pictures = imagesOfRecipe(await this.pictures(), recipeFileName);
      for (const picture of pictures) await this.api.delete(picture.id);
      return pictures.map((picture) => picture.id);
    });
  }

  /** Renames the pictures of a recipe along with it, keeping their extensions. */
  renameRecipeImages(oldRecipeFileName: string, newRecipeFileName: string): Promise<RemoteImageFile[]> {
    return friendly(async () => {
      const renamed: RemoteImageFile[] = [];
      for (const picture of imagesOfRecipe(await this.pictures(), oldRecipeFileName)) {
        const name = renamedImageName(picture.name, newRecipeFileName);
        renamed.push(toImageFile(await this.api.move(picture.id, `${IMAGE_FOLDER}/${name}`)));
      }
      return renamed;
    });
  }

  private async pictures(): Promise<RemoteImageFile[]> {
    try {
      return files(await this.api.listFolder(IMAGE_FOLDER)).map(toImageFile);
    } catch (error) {
      if (isKind(error, 'not-found')) return [];
      throw error;
    }
  }
}

function files(entries: DropboxMetadata[]): DropboxMetadata[] {
  return entries.filter((entry) => entry['.tag'] === 'file');
}

function toRecipeFile(metadata: DropboxMetadata): RemoteRecipeFile {
  return { id: metadata.id ?? '', name: metadata.name, rev: metadata.rev ?? '' };
}

function toImageFile(metadata: DropboxMetadata): RemoteImageFile {
  return { id: metadata.id ?? '', name: metadata.name, modifiedTime: metadata.server_modified ?? '' };
}

function isKind(error: unknown, kind: DropboxError['kind']): boolean {
  return error instanceof DropboxError && error.kind === kind;
}

function alreadyExists(fileName: string): Error {
  return new Error(`In der Dropbox gibt es schon „${fileName}“. Bitte einen anderen Namen wählen.`);
}

/** Recipes cached while the app still used Google Drive carry Drive ids; they are replaced by the next sync. */
function requireDropboxId(id: string, rev?: string): void {
  if (!id.startsWith('id:') || rev === '') {
    throw new Error('Dieses Rezept stammt noch aus Google Drive. Bitte erst mit der Dropbox abgleichen.');
  }
}

/** Runs a Dropbox call and turns its errors into German messages for the UI. */
async function friendly<T>(action: () => Promise<T>): Promise<T> {
  try {
    return await action();
  } catch (error) {
    throw toFriendlyError(error);
  }
}

export function toFriendlyError(error: unknown): Error {
  if (error instanceof DropboxAuthError) return error;
  if (!(error instanceof DropboxError)) return error instanceof Error ? error : new Error(String(error));
  switch (error.kind) {
    case 'auth':
      return new Error('Die Dropbox-Anmeldung ist abgelaufen. Bitte in den Einstellungen neu verbinden.');
    case 'network':
      return new Error('Dropbox ist nicht erreichbar. Besteht eine Internetverbindung?');
    case 'rate-limit':
      return new Error('Dropbox bittet um eine kurze Pause. Bitte gleich noch einmal versuchen.');
    case 'server':
      return new Error('Dropbox ist gerade nicht erreichbar. Bitte später noch einmal versuchen.');
    case 'not-found':
      return new Error('Die Datei gibt es in der Dropbox nicht mehr. Bitte erst abgleichen.');
    default:
      return new Error(`Dropbox-Anfrage fehlgeschlagen (${error.summary || error.status}).`);
  }
}
