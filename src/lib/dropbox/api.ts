/**
 * Dropbox API v2 called straight from the browser with fetch (taken over from ReDo/Seedly). On HTTP 401 the
 * access token is refreshed once and the call repeated.
 */

const RPC_BASE = 'https://api.dropboxapi.com/2';
const CONTENT_BASE = 'https://content.dropboxapi.com/2';

export type DropboxErrorKind =
  | 'auth'
  /** 409 …/conflict/…: the path exists already, or the revision is outdated. */
  | 'conflict'
  /** 409 …/not_found/… */
  | 'not-found'
  /** Other 409 errors of the endpoint. */
  | 'endpoint'
  | 'bad-request'
  | 'rate-limit'
  | 'server'
  | 'network'
  | 'other';

export class DropboxError extends Error {
  constructor(
    readonly kind: DropboxErrorKind,
    readonly status: number,
    readonly summary: string,
    readonly retryAfterSeconds: number | null = null,
  ) {
    super(summary);
    this.name = 'DropboxError';
  }
}

export function classifyDropboxError(status: number, summary: string): DropboxErrorKind {
  if (status === 0) return 'network';
  if (status === 401) return 'auth';
  if (status === 409) {
    if (/conflict/.test(summary)) return 'conflict';
    if (/not_found/.test(summary)) return 'not-found';
    return 'endpoint';
  }
  if (status === 400) return 'bad-request';
  if (status === 429) return 'rate-limit';
  if (status >= 500) return 'server';
  return 'other';
}

/** The Dropbox-API-Arg travels in an HTTP header: non-ASCII characters must be escaped as \uXXXX. */
export function headerSafeJson(value: unknown): string {
  return JSON.stringify(value).replace(
    /[\u007f-￿]/g,
    (character) => `\\u${character.charCodeAt(0).toString(16).padStart(4, '0')}`,
  );
}

export interface DropboxMetadata {
  '.tag': 'file' | 'folder' | 'deleted';
  name: string;
  path_display?: string;
  path_lower?: string;
  /** Stable across renames and moves, usable as a path ("id:…"). */
  id?: string;
  /** Changes with every new content; used to detect changes and to update only an unchanged file. */
  rev?: string;
  size?: number;
  /** RFC 3339, set by the server. */
  server_modified?: string;
}

export type WriteMode = { '.tag': 'add' } | { '.tag': 'overwrite' } | { '.tag': 'update'; update: string };

export interface TokenProvider {
  getAccessToken(): Promise<string>;
  refresh(): Promise<string>;
}

export class DropboxClient {
  constructor(
    private readonly tokens: TokenProvider,
    private readonly fetchImpl: typeof fetch = (...args) => fetch(...args),
  ) {}

  getMetadata(path: string): Promise<DropboxMetadata> {
    return this.rpc<DropboxMetadata>('files/get_metadata', { path });
  }

  /** All entries of a folder (following has_more). */
  async listFolder(path: string): Promise<DropboxMetadata[]> {
    let page = await this.rpc<ListPage>('files/list_folder', { path });
    const entries = [...page.entries];
    while (page.has_more) {
      page = await this.rpc<ListPage>('files/list_folder/continue', { cursor: page.cursor });
      entries.push(...page.entries);
    }
    return entries;
  }

  /** Writes a file; missing parent folders are created by Dropbox. Never renames on conflict. */
  async upload(path: string, content: string | Blob, mode: WriteMode): Promise<DropboxMetadata> {
    const response = await this.call(`${CONTENT_BASE}/files/upload`, {
      headers: {
        'Content-Type': 'application/octet-stream',
        'Dropbox-API-Arg': headerSafeJson({
          path,
          mode,
          autorename: false,
          mute: true,
          strict_conflict: true,
        }),
      },
      body: typeof content === 'string' ? new TextEncoder().encode(content) : content,
    });
    return (await response.json()) as DropboxMetadata;
  }

  async downloadText(path: string): Promise<string> {
    return (await this.download(path)).text();
  }

  async downloadBlob(path: string): Promise<Blob> {
    return (await this.download(path)).blob();
  }

  /** Renames or moves a file; fails with a conflict if the target exists. */
  async move(fromPath: string, toPath: string): Promise<DropboxMetadata> {
    const result = await this.rpc<{ metadata: DropboxMetadata }>('files/move_v2', {
      from_path: fromPath,
      to_path: toPath,
      autorename: false,
    });
    return result.metadata;
  }

  /** Deletes a file; Dropbox keeps it restorable under "Deleted files" for a while. */
  async delete(path: string): Promise<void> {
    await this.rpc('files/delete_v2', { path });
  }

  private download(path: string): Promise<Response> {
    return this.call(`${CONTENT_BASE}/files/download`, {
      headers: { 'Dropbox-API-Arg': headerSafeJson({ path }) },
    });
  }

  private async rpc<T>(endpoint: string, args: unknown): Promise<T> {
    const response = await this.call(`${RPC_BASE}/${endpoint}`, {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
    });
    return (await response.json()) as T;
  }

  private async call(
    url: string,
    init: { headers: Record<string, string>; body?: BodyInit },
  ): Promise<Response> {
    const first = await this.send(url, init, await this.tokens.getAccessToken());
    if (first.status !== 401) return ensureOk(first);
    await first.body?.cancel();
    return ensureOk(await this.send(url, init, await this.tokens.refresh()));
  }

  private async send(
    url: string,
    init: { headers: Record<string, string>; body?: BodyInit },
    token: string,
  ): Promise<Response> {
    try {
      return await this.fetchImpl(url, {
        method: 'POST',
        headers: { ...init.headers, Authorization: `Bearer ${token}` },
        ...(init.body === undefined ? {} : { body: init.body }),
      });
    } catch (error) {
      throw new DropboxError('network', 0, error instanceof Error ? error.message : String(error));
    }
  }
}

interface ListPage {
  entries: DropboxMetadata[];
  cursor: string;
  has_more: boolean;
}

async function ensureOk(response: Response): Promise<Response> {
  if (response.ok) return response;
  const text = await response.text().catch(() => '');
  let summary = text || response.statusText;
  try {
    summary = (JSON.parse(text) as { error_summary?: string }).error_summary ?? summary;
  } catch {
    // plain text error
  }
  const retryAfter = response.headers.get('Retry-After');
  throw new DropboxError(
    classifyDropboxError(response.status, summary),
    response.status,
    summary,
    retryAfter === null ? null : Number(retryAfter),
  );
}
