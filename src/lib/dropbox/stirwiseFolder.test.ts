import { beforeEach, describe, expect, it } from 'vitest';
import { DropboxError, type DropboxMetadata, type WriteMode } from './api';
import { StirwiseFolder, toFriendlyError, type DropboxFilesApi } from './stirwiseFolder';

interface FakeFile {
  id: string;
  path: string;
  rev: string;
  modified: string;
  content: string | Blob;
}

/** An app folder in memory, with the Dropbox behaviour the app relies on (case-insensitive paths, revisions). */
class FakeDropbox implements DropboxFilesApi {
  files: FakeFile[] = [];
  private counter = 0;

  put(path: string, content: string | Blob = 'x'): FakeFile {
    const file = {
      id: `id:${++this.counter}`,
      path,
      rev: `r${this.counter}`,
      modified: `t${this.counter}`,
      content,
    };
    this.files.push(file);
    return file;
  }

  async listFolder(path: string): Promise<DropboxMetadata[]> {
    const inside = this.files.filter((file) => folderOf(file.path) === path.toLowerCase());
    if (inside.length === 0) throw new DropboxError('not-found', 409, 'path/not_found/');
    return inside.map(meta);
  }

  async getMetadata(path: string): Promise<DropboxMetadata> {
    return meta(this.find(path));
  }

  async downloadText(path: string): Promise<string> {
    return String(this.find(path).content);
  }

  async downloadBlob(path: string): Promise<Blob> {
    const { content } = this.find(path);
    return content instanceof Blob ? content : new Blob([content]);
  }

  async upload(path: string, content: string | Blob, mode: WriteMode): Promise<DropboxMetadata> {
    const existing = this.files.find((file) => file.path.toLowerCase() === path.toLowerCase());
    if (existing) {
      if (mode['.tag'] === 'add') throw new DropboxError('conflict', 409, 'path/conflict/file/');
      if (mode['.tag'] === 'update' && mode.update !== existing.rev) {
        throw new DropboxError('conflict', 409, 'path/conflict/file/');
      }
      existing.rev = `r${++this.counter}`;
      existing.modified = `t${this.counter}`;
      existing.content = content;
      return meta(existing);
    }
    if (mode['.tag'] === 'update') throw new DropboxError('conflict', 409, 'path/conflict/file/');
    return meta(this.put(path, content));
  }

  async move(fromPath: string, toPath: string): Promise<DropboxMetadata> {
    const file = this.find(fromPath);
    const target = this.files.find((other) => other.path.toLowerCase() === toPath.toLowerCase());
    if (target && target !== file) throw new DropboxError('conflict', 409, 'to/conflict/file/');
    file.path = toPath;
    return meta(file);
  }

  async delete(path: string): Promise<void> {
    const file = this.find(path);
    this.files = this.files.filter((other) => other !== file);
  }

  paths(): string[] {
    return this.files.map((file) => file.path).sort();
  }

  private find(path: string): FakeFile {
    const file = this.files.find((other) =>
      path.startsWith('id:') ? other.id === path : other.path.toLowerCase() === path.toLowerCase(),
    );
    if (!file) throw new DropboxError('not-found', 409, 'path/not_found/');
    return file;
  }
}

function folderOf(path: string): string {
  return path.slice(0, path.lastIndexOf('/')).toLowerCase();
}

function meta(file: FakeFile): DropboxMetadata {
  return {
    '.tag': 'file',
    id: file.id,
    name: file.path.slice(file.path.lastIndexOf('/') + 1),
    path_display: file.path,
    rev: file.rev,
    server_modified: file.modified,
  };
}

describe('StirwiseFolder', () => {
  let dropbox: FakeDropbox;
  let folder: StirwiseFolder;

  beforeEach(() => {
    dropbox = new FakeDropbox();
    folder = new StirwiseFolder(dropbox);
  });

  describe('reading', () => {
    it('lists recipe files with id and revision and reads them by id', async () => {
      const file = dropbox.put('/rezepte/Gulasch.cook', 'Gulasch-Text');
      expect(await folder.listRecipeFiles()).toEqual([{ id: file.id, name: 'Gulasch.cook', rev: file.rev }]);
      expect(await folder.readText(file.id)).toBe('Gulasch-Text');
    });

    it('explains a missing recipe folder instead of reporting an empty collection', async () => {
      await expect(folder.listRecipeFiles()).rejects.toThrow('Ordner „Apps/Stirwise/rezepte“');
    });

    it('treats a missing picture folder as no pictures', async () => {
      expect(await folder.listImageFiles()).toEqual([]);
    });
  });

  describe('recipes', () => {
    it('saves a new recipe and never overwrites an existing one', async () => {
      const saved = await folder.saveNewRecipeFile('Suppe.cook', 'neu');
      expect(saved).toMatchObject({ name: 'Suppe.cook' });
      expect(dropbox.paths()).toEqual(['/rezepte/Suppe.cook']);
      await expect(folder.saveNewRecipeFile('suppe.cook', 'anders')).rejects.toThrow(
        'In der Dropbox gibt es schon „suppe.cook“',
      );
    });

    it('overwrites an edited recipe only if it is unchanged since the last sync', async () => {
      const file = dropbox.put('/rezepte/Gulasch.cook', 'alt');
      const saved = await folder.updateRecipeFile(file.id, 'neu', file.rev);
      expect(saved.rev).not.toBe('r1');
      expect(await folder.readText(file.id)).toBe('neu');
      await expect(folder.updateRecipeFile(file.id, 'noch neuer', 'r1')).rejects.toThrow(
        'inzwischen in der Dropbox geändert',
      );
      expect(await folder.readText(file.id)).toBe('neu');
    });

    it('refuses to save recipes cached from Google Drive', async () => {
      await expect(folder.updateRecipeFile('1AbCdriveId', 'text', '2026-01-01T00:00:00Z')).rejects.toThrow(
        'stammt noch aus Google Drive',
      );
    });

    it('renames a recipe and keeps its id; an existing name is refused', async () => {
      const file = dropbox.put('/rezepte/Gulasch.cook');
      dropbox.put('/rezepte/Suppe.cook');
      expect(await folder.renameRecipeFile(file.id, 'Rindergulasch.cook')).toMatchObject({
        id: file.id,
        name: 'Rindergulasch.cook',
      });
      await expect(folder.renameRecipeFile(file.id, 'Suppe.cook')).rejects.toThrow(
        'gibt es schon „Suppe.cook“',
      );
    });

    it('deletes a recipe', async () => {
      const file = dropbox.put('/rezepte/Gulasch.cook');
      await folder.deleteRecipeFile(file.id);
      expect(dropbox.paths()).toEqual([]);
    });
  });

  describe('pictures', () => {
    it('saves the picture as <recipe>.jpg and deletes older ones with other extensions', async () => {
      const png = dropbox.put('/bilder/Gulasch.png');
      dropbox.put('/bilder/Suppe.jpg');
      const saved = await folder.saveRecipeImage('Gulasch.cook', new Blob(['jpeg']));
      expect(saved.file).toMatchObject({ name: 'Gulasch.jpg' });
      expect(saved.deletedIds).toEqual([png.id]);
      expect(dropbox.paths()).toEqual(['/bilder/Gulasch.jpg', '/bilder/Suppe.jpg']);
    });

    it('replaces an existing picture of the same name, also in other spelling', async () => {
      const old = dropbox.put('/bilder/gulasch.JPG', 'alt');
      const saved = await folder.saveRecipeImage('Gulasch.cook', new Blob(['neu']));
      expect(saved.file.id).toBe(old.id);
      expect(saved.deletedIds).toEqual([]);
      expect(dropbox.files).toHaveLength(1);
    });

    it('renames and deletes the pictures along with their recipe', async () => {
      dropbox.put('/bilder/Gulasch.png');
      dropbox.put('/bilder/Gulasch.jpg');
      const renamed = await folder.renameRecipeImages('Gulasch.cook', 'Rindergulasch.cook');
      expect(renamed.map((file) => file.name).sort()).toEqual(['Rindergulasch.jpg', 'Rindergulasch.png']);
      const deleted = await folder.deleteRecipeImages('Rindergulasch.cook');
      expect(deleted).toHaveLength(2);
      expect(dropbox.paths()).toEqual([]);
    });
  });
});

describe('toFriendlyError', () => {
  it('turns Dropbox errors into German messages', () => {
    expect(toFriendlyError(new DropboxError('network', 0, 'Failed to fetch')).message).toContain(
      'Internetverbindung',
    );
    expect(toFriendlyError(new DropboxError('auth', 401, 'invalid_access_token/')).message).toContain(
      'neu verbinden',
    );
    expect(toFriendlyError(new DropboxError('bad-request', 400, 'Error in call')).message).toContain(
      'Error in call',
    );
  });
});
