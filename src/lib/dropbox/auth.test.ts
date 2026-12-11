import { describe, expect, it, vi } from 'vitest';
import { AUTH_KEY, DropboxAuth, ownRedirect, parseDropboxRedirect, PENDING_KEY } from './auth';

class MemoryStorage implements Storage {
  private readonly data = new Map<string, string>();
  get length(): number {
    return this.data.size;
  }
  clear(): void {
    this.data.clear();
  }
  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }
  key(index: number): string | null {
    return [...this.data.keys()][index] ?? null;
  }
  removeItem(key: string): void {
    this.data.delete(key);
  }
  setItem(key: string, value: string): void {
    this.data.set(key, value);
  }
}

const redirectUri = 'https://example.test/Stirwise/';

function setup(fetchImpl: typeof fetch, storage = new MemoryStorage()) {
  const onChange = vi.fn();
  const sleep = vi.fn(async () => undefined);
  const auth = new DropboxAuth('app-key', redirectUri, storage, fetchImpl, onChange, sleep);
  return { auth, storage, onChange, sleep };
}

const rateLimited = () =>
  Response.json(
    { error: 'Request has been rate limited! See drl/fs-rate-limit. ORIGINAL STACK TRACE: …' },
    { status: 429 },
  );

async function startLogin(auth: DropboxAuth): Promise<URLSearchParams> {
  return new URL(await auth.authorizeUrl('#/einstellungen')).searchParams;
}

describe('parseDropboxRedirect', () => {
  it('reads code and state, ignores addresses without them', () => {
    expect(parseDropboxRedirect('?code=C&state=S')).toEqual({ code: 'C', state: 'S', error: null });
    expect(parseDropboxRedirect('?error=access_denied&state=S')).toMatchObject({ error: 'access_denied' });
    expect(parseDropboxRedirect('')).toBeNull();
  });
});

describe('ownRedirect', () => {
  it('claims only answers to a Dropbox sign-in started here', async () => {
    const { auth, storage } = setup(vi.fn());
    const state = (await startLogin(auth)).get('state');
    expect(ownRedirect(`?code=C&state=${state}`, storage)).toEqual({
      redirect: { code: 'C', state, error: null },
      returnHash: '#/einstellungen',
    });
    // e.g. the Spotify sign-in, which uses the same redirect address
    expect(ownRedirect('?code=C&state=other', storage)).toBeNull();
    expect(ownRedirect(`?code=C&state=${state}`, new MemoryStorage())).toBeNull();
  });
});

describe('DropboxAuth', () => {
  it('builds the sign-in address with PKCE and offline access, without a secret', async () => {
    const { auth } = setup(vi.fn());
    const params = await startLogin(auth);
    expect(params.get('client_id')).toBe('app-key');
    expect(params.get('code_challenge_method')).toBe('S256');
    expect(params.get('token_access_type')).toBe('offline');
    expect(params.get('redirect_uri')).toBe(redirectUri);
    expect([...params.keys()]).not.toContain('client_secret');
  });

  it('exchanges the code and keeps only the refresh token', async () => {
    const fetchMock = vi.fn(async () =>
      Response.json({ access_token: 'sl.A', expires_in: 14400, refresh_token: 'R', account_id: 'dbid:1' }),
    );
    const { auth, storage, onChange } = setup(fetchMock);
    const state = (await startLogin(auth)).get('state');
    await auth.completeLogin({ code: 'C', state, error: null });

    const body = new URLSearchParams(
      String((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body),
    );
    expect(body.get('grant_type')).toBe('authorization_code');
    expect(body.get('code_verifier')).toMatch(/^[A-Za-z0-9_-]{43,}$/);
    expect(body.has('client_secret')).toBe(false);
    expect(storage.getItem(AUTH_KEY)).toBe('{"refreshToken":"R","accountId":"dbid:1"}');
    expect(storage.getItem(PENDING_KEY)).toBeNull();
    expect(auth.connected).toBe(true);
    expect(onChange).toHaveBeenCalled();
    await expect(auth.getAccessToken()).resolves.toBe('sl.A');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('repeats the code exchange when Dropbox is briefly rate limited (first sign-in)', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(rateLimited())
      .mockResolvedValueOnce(new Response('', { status: 429, headers: { 'Retry-After': '2' } }))
      .mockResolvedValueOnce(
        Response.json({ access_token: 'sl.A', expires_in: 14400, refresh_token: 'R', account_id: 'dbid:1' }),
      );
    const { auth, sleep } = setup(fetchMock);
    const state = (await startLogin(auth)).get('state');
    await auth.completeLogin({ code: 'C', state, error: null });
    expect(auth.connected).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(sleep.mock.calls).toEqual([[1000], [2000]]);
  });

  it('gives up after a few tries with a short German message instead of the server text', async () => {
    const fetchMock = vi.fn(async () => rateLimited());
    const { auth } = setup(fetchMock);
    const state = (await startLogin(auth)).get('state');
    const result = auth.completeLogin({ code: 'C', state, error: null });
    await expect(result).rejects.toMatchObject({ code: 'busy' });
    await expect(result).rejects.toThrow('Dropbox ist gerade überlastet.');
    expect(fetchMock).toHaveBeenCalledTimes(4);
    expect(auth.connected).toBe(false);
  });

  it('refuses an answer with a foreign state', async () => {
    const fetchMock = vi.fn();
    const { auth } = setup(fetchMock);
    await startLogin(auth);
    await expect(auth.completeLogin({ code: 'C', state: 'other', error: null })).rejects.toMatchObject({
      code: 'state_mismatch',
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('reports a cancelled sign-in in German', async () => {
    const { auth } = setup(vi.fn());
    await startLogin(auth);
    await expect(auth.completeLogin({ code: null, state: 's', error: 'access_denied' })).rejects.toThrow(
      'Die Dropbox-Anmeldung wurde abgebrochen.',
    );
    expect(auth.connected).toBe(false);
  });

  it('gets a fresh access token with the stored refresh token, once for parallel calls', async () => {
    const storage = new MemoryStorage();
    storage.setItem(AUTH_KEY, '{"refreshToken":"R","accountId":"dbid:1"}');
    const fetchMock = vi.fn(async () => Response.json({ access_token: 'sl.B', expires_in: 14400 }));
    const { auth } = setup(fetchMock, storage);

    const [first, second] = await Promise.all([auth.getAccessToken(), auth.getAccessToken()]);
    expect([first, second]).toEqual(['sl.B', 'sl.B']);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const body = new URLSearchParams(
      String((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body),
    );
    expect(body.get('grant_type')).toBe('refresh_token');
    expect(body.get('refresh_token')).toBe('R');
  });

  it('forgets the sign-in when Dropbox no longer accepts the refresh token', async () => {
    const storage = new MemoryStorage();
    storage.setItem(AUTH_KEY, '{"refreshToken":"R","accountId":"dbid:1"}');
    const fetchMock = vi.fn(async () =>
      Response.json(
        { error: 'invalid_grant', error_description: 'refresh token is invalid' },
        { status: 400 },
      ),
    );
    const { auth, onChange } = setup(fetchMock, storage);
    await expect(auth.getAccessToken()).rejects.toMatchObject({ code: 'invalid_grant' });
    expect(auth.connected).toBe(false);
    expect(storage.getItem(AUTH_KEY)).toBeNull();
    expect(onChange).toHaveBeenCalled();
  });

  it('keeps the sign-in when offline', async () => {
    const storage = new MemoryStorage();
    storage.setItem(AUTH_KEY, '{"refreshToken":"R","accountId":"dbid:1"}');
    const { auth } = setup(vi.fn().mockRejectedValue(new TypeError('Failed to fetch')), storage);
    await expect(auth.getAccessToken()).rejects.toMatchObject({ code: 'network' });
    expect(auth.connected).toBe(true);
  });

  it('revokes the token and forgets it on disconnect', async () => {
    const storage = new MemoryStorage();
    storage.setItem(AUTH_KEY, '{"refreshToken":"R","accountId":"dbid:1"}');
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ access_token: 'sl.C', expires_in: 14400 }))
      .mockResolvedValueOnce(new Response(null, { status: 200 }));
    const { auth } = setup(fetchMock, storage);
    await auth.disconnect();
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain('/auth/token/revoke');
    expect(auth.connected).toBe(false);
  });
});
