import { describe, expect, it, vi } from 'vitest';
import { classifyDropboxError, DropboxClient, headerSafeJson, type TokenProvider } from './api';

function tokens(): TokenProvider & { refresh: ReturnType<typeof vi.fn> } {
  return { getAccessToken: vi.fn(async () => 'old'), refresh: vi.fn(async () => 'new') };
}

function headersOf(call: unknown): Record<string, string> {
  return (call as [string, { headers: Record<string, string> }])[1].headers;
}

describe('classifyDropboxError', () => {
  it.each([
    [401, 'expired_access_token/', 'auth'],
    [409, 'path/conflict/file/..', 'conflict'],
    [409, 'path/not_found/..', 'not-found'],
    [409, 'path/malformed_path/', 'endpoint'],
    [400, 'Error in call', 'bad-request'],
    [429, 'too_many_requests/', 'rate-limit'],
    [503, '', 'server'],
    [0, '', 'network'],
  ] as const)('%i %s → %s', (status, summary, kind) => {
    expect(classifyDropboxError(status, summary)).toBe(kind);
  });
});

describe('headerSafeJson', () => {
  it('escapes umlauts for the HTTP header', () => {
    expect(headerSafeJson({ path: '/rezepte/Käsespätzle.cook' })).toBe(
      '{"path":"/rezepte/K\\u00e4sesp\\u00e4tzle.cook"}',
    );
  });
});

describe('DropboxClient', () => {
  it('refreshes the token once after HTTP 401 and repeats the call', async () => {
    const provider = tokens();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ error_summary: 'expired_access_token/' }, { status: 401 }))
      .mockResolvedValueOnce(Response.json({ '.tag': 'file', name: 'A.cook', rev: 'r1' }));
    const client = new DropboxClient(provider, fetchMock);

    await expect(client.getMetadata('id:a')).resolves.toMatchObject({ rev: 'r1' });
    expect(provider.refresh).toHaveBeenCalledTimes(1);
    expect(headersOf(fetchMock.mock.calls[1]).Authorization).toBe('Bearer new');
  });

  it('repeats at most once', async () => {
    const fetchMock = vi.fn(async () =>
      Response.json({ error_summary: 'invalid_access_token/' }, { status: 401 }),
    );
    const client = new DropboxClient(tokens(), fetchMock);
    await expect(client.getMetadata('/x')).rejects.toMatchObject({ kind: 'auth' });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('uploads without renaming and reports conflicts', async () => {
    const fetchMock = vi.fn(async () =>
      Response.json({ error_summary: 'path/conflict/file/...' }, { status: 409 }),
    );
    const client = new DropboxClient(tokens(), fetchMock);
    await expect(client.upload('/rezepte/A.cook', 'text', { '.tag': 'add' })).rejects.toMatchObject({
      kind: 'conflict',
      status: 409,
    });
    expect(JSON.parse(headersOf(fetchMock.mock.calls[0])['Dropbox-API-Arg'] ?? '')).toMatchObject({
      path: '/rezepte/A.cook',
      mode: { '.tag': 'add' },
      autorename: false,
      strict_conflict: true,
    });
  });

  it('reads Retry-After on rate limits', async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response('{"error_summary":"too_many_requests/"}', {
          status: 429,
          headers: { 'Retry-After': '7' },
        }),
    );
    const client = new DropboxClient(tokens(), fetchMock);
    await expect(client.getMetadata('/x')).rejects.toMatchObject({
      kind: 'rate-limit',
      retryAfterSeconds: 7,
    });
  });

  it('reports a failing fetch as a network error', async () => {
    const client = new DropboxClient(tokens(), vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    await expect(client.listFolder('/rezepte')).rejects.toMatchObject({ kind: 'network', status: 0 });
  });

  it('follows has_more when listing a folder', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ entries: [{ name: 'a' }], cursor: 'c1', has_more: true }))
      .mockResolvedValueOnce(Response.json({ entries: [{ name: 'b' }], cursor: 'c2', has_more: false }));
    const client = new DropboxClient(tokens(), fetchMock);
    const entries = await client.listFolder('/rezepte');
    expect(entries.map((entry) => entry.name)).toEqual(['a', 'b']);
    expect(JSON.parse(String((fetchMock.mock.calls[1] as [string, RequestInit])[1].body))).toEqual({
      cursor: 'c1',
    });
  });

  it('returns the metadata of a moved file', async () => {
    const fetchMock = vi.fn(async () => Response.json({ metadata: { '.tag': 'file', name: 'B.cook' } }));
    const client = new DropboxClient(tokens(), fetchMock);
    await expect(client.move('id:a', '/rezepte/B.cook')).resolves.toMatchObject({ name: 'B.cook' });
  });
});
