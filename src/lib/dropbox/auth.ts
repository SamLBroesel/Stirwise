import { challengeFor, createVerifier } from '../oauth/pkce';
import type { TokenProvider } from './api';

/**
 * Dropbox sign-in with Authorization Code + PKCE (taken over from ReDo/Seedly): no server, no client secret,
 * the app key is public. The long-lived refresh token stays in localStorage on this device, the short-lived
 * access token only in memory. With the refresh token the app syncs in the background without asking again.
 */

export const DROPBOX_AUTHORIZE_URL = 'https://www.dropbox.com/oauth2/authorize';
export const DROPBOX_TOKEN_URL = 'https://api.dropboxapi.com/oauth2/token';
const REVOKE_URL = 'https://api.dropboxapi.com/2/auth/token/revoke';

/** Refresh token and account (localStorage). */
export const AUTH_KEY = 'stirwise.dropbox';
/** Sign-in in progress; localStorage, because on Android the redirect may come back in another tab. */
export const PENDING_KEY = 'stirwise.dropboxPending';

/** Access tokens this close to expiry are refreshed first. */
const REFRESH_MARGIN_MS = 60_000;
/**
 * Waits before repeating a token request Dropbox answered with "too many requests" or a server error. On the
 * first sign-in Dropbox creates the app folder, which can hit a short-lived internal limit (HTTP 429).
 */
const RETRY_DELAYS_MS = [1_000, 3_000, 6_000];
const MAX_RETRY_AFTER_MS = 15_000;

export class DropboxAuthError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'DropboxAuthError';
  }
}

/** What Dropbox sends back to the redirect URI. */
export interface DropboxRedirect {
  code: string | null;
  state: string | null;
  error: string | null;
}

interface PendingLogin {
  verifier: string;
  state: string;
  /** Hash route to show after the sign-in. */
  returnHash: string;
}

interface StoredAuth {
  refreshToken: string;
  accountId: string;
}

interface TokenResponse {
  access_token: string;
  expires_in: number;
  refresh_token?: string;
  account_id?: string;
}

export function parseDropboxRedirect(search: string): DropboxRedirect | null {
  const params = new URLSearchParams(search);
  if (!params.has('code') && !params.has('error')) return null;
  return { code: params.get('code'), state: params.get('state'), error: params.get('error') };
}

/**
 * The redirect in the address if it answers a Dropbox sign-in started on this device (matching state),
 * together with the page to return to. Spotify uses the same redirect address; its answers do not match.
 */
export function ownRedirect(
  search: string,
  storage: Storage,
): { redirect: DropboxRedirect; returnHash: string } | null {
  const redirect = parseDropboxRedirect(search);
  const pending = readPending(storage);
  if (!redirect || !pending || redirect.state !== pending.state) return null;
  return { redirect, returnHash: pending.returnHash };
}

function readPending(storage: Storage): PendingLogin | null {
  try {
    const value = JSON.parse(storage.getItem(PENDING_KEY) ?? 'null') as Partial<PendingLogin> | null;
    if (!value?.verifier || !value.state || typeof value.returnHash !== 'string') return null;
    return value as PendingLogin;
  } catch {
    return null;
  }
}

export function readStoredAuth(storage: Storage): StoredAuth | null {
  try {
    const value = JSON.parse(storage.getItem(AUTH_KEY) ?? 'null') as Partial<StoredAuth> | null;
    if (!value?.refreshToken || typeof value.accountId !== 'string') return null;
    return value as StoredAuth;
  } catch {
    return null;
  }
}

export class DropboxAuth implements TokenProvider {
  private accessToken: string | null = null;
  private expiresAt = 0;
  private refreshing: Promise<string> | null = null;

  constructor(
    private readonly appKey: string,
    private readonly redirectUri: string,
    private readonly storage: Storage,
    private readonly fetchImpl: typeof fetch = (...args) => fetch(...args),
    /** Called when the connection is made or lost. */
    private readonly onChange: () => void = () => undefined,
    private readonly sleep: (ms: number) => Promise<void> = (ms) =>
      new Promise((resolve) => setTimeout(resolve, ms)),
  ) {}

  get connected(): boolean {
    return readStoredAuth(this.storage) !== null;
  }

  /** Address of the Dropbox sign-in page; remembers verifier and state for the way back. */
  async authorizeUrl(returnHash: string): Promise<string> {
    const verifier = createVerifier((bytes) => crypto.getRandomValues(bytes));
    const state = createVerifier((bytes) => crypto.getRandomValues(bytes), 16);
    const pending: PendingLogin = { verifier, state, returnHash };
    this.storage.setItem(PENDING_KEY, JSON.stringify(pending));
    const params = new URLSearchParams({
      client_id: this.appKey,
      response_type: 'code',
      code_challenge: await challengeFor(verifier, crypto.subtle),
      code_challenge_method: 'S256',
      token_access_type: 'offline',
      redirect_uri: this.redirectUri,
      state,
    });
    return `${DROPBOX_AUTHORIZE_URL}?${params.toString()}`;
  }

  /** Exchanges the code from the redirect for tokens. Throws with a German message on failure. */
  async completeLogin(redirect: DropboxRedirect): Promise<void> {
    const pending = readPending(this.storage);
    this.storage.removeItem(PENDING_KEY);
    if (redirect.error) {
      throw new DropboxAuthError(
        redirect.error,
        redirect.error === 'access_denied'
          ? 'Die Dropbox-Anmeldung wurde abgebrochen.'
          : `Dropbox-Anmeldung fehlgeschlagen: ${redirect.error}`,
      );
    }
    if (!pending || !redirect.code || redirect.state !== pending.state) {
      throw new DropboxAuthError(
        'state_mismatch',
        'Die Dropbox-Anmeldung passt nicht zu dieser Sitzung. Bitte noch einmal verbinden.',
      );
    }
    const token = await this.tokenRequest({
      grant_type: 'authorization_code',
      code: redirect.code,
      code_verifier: pending.verifier,
      redirect_uri: this.redirectUri,
    });
    if (!token.refresh_token) {
      throw new DropboxAuthError('no_refresh_token', 'Dropbox hat keinen Erneuerungsschlüssel geliefert.');
    }
    const stored: StoredAuth = { refreshToken: token.refresh_token, accountId: token.account_id ?? '' };
    this.storage.setItem(AUTH_KEY, JSON.stringify(stored));
    this.accept(token);
    this.onChange();
  }

  /** A valid access token; refreshed with the stored refresh token when missing or about to expire. */
  async getAccessToken(): Promise<string> {
    if (this.accessToken && this.expiresAt - REFRESH_MARGIN_MS > Date.now()) return this.accessToken;
    return this.refresh();
  }

  /** Parallel calls share one request. */
  refresh(): Promise<string> {
    this.refreshing ??= this.performRefresh().finally(() => {
      this.refreshing = null;
    });
    return this.refreshing;
  }

  /** Revokes the token at Dropbox (if reachable) and forgets it here. */
  async disconnect(): Promise<void> {
    try {
      const token = this.accessToken ?? (await this.refresh().catch(() => null));
      if (token) {
        await this.fetchImpl(REVOKE_URL, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
      }
    } catch {
      // Offline: the token is forgotten here anyway; access can also be removed in the Dropbox settings.
    } finally {
      this.forget();
    }
  }

  private async performRefresh(): Promise<string> {
    const stored = readStoredAuth(this.storage);
    if (!stored) throw new DropboxAuthError('not_connected', 'Nicht mit Dropbox verbunden.');
    try {
      const token = await this.tokenRequest({
        grant_type: 'refresh_token',
        refresh_token: stored.refreshToken,
      });
      this.accept(token);
      return token.access_token;
    } catch (error) {
      // Access removed in Dropbox (or app key changed): the stored sign-in is useless now.
      if (error instanceof DropboxAuthError && error.code === 'invalid_grant') this.forget();
      throw error;
    }
  }

  private async tokenRequest(fields: Record<string, string>): Promise<TokenResponse> {
    let response = await this.postToken(fields);
    for (const delay of RETRY_DELAYS_MS) {
      if (!isTemporary(response.status)) break;
      await response.body?.cancel();
      await this.sleep(retryDelay(response, delay));
      response = await this.postToken(fields);
    }
    if (isTemporary(response.status)) {
      throw new DropboxAuthError(
        'busy',
        'Dropbox ist gerade überlastet. Bitte in ein paar Minuten noch einmal versuchen.',
      );
    }
    if (!response.ok) {
      const body = (await response.json().catch(() => ({}))) as { error?: string };
      const code = body.error ?? `http_${response.status}`;
      throw new DropboxAuthError(
        code,
        code === 'invalid_grant'
          ? 'Die Dropbox-Anmeldung ist nicht mehr gültig. Bitte neu verbinden.'
          : `Dropbox-Anmeldung fehlgeschlagen (${code.length > 80 ? `${code.slice(0, 80)} …` : code}).`,
      );
    }
    const token = (await response.json()) as Partial<TokenResponse>;
    if (typeof token.access_token !== 'string' || !token.access_token) {
      throw new DropboxAuthError('no_access_token', 'Dropbox hat keinen Zugangsschlüssel geliefert.');
    }
    return { expires_in: 14_400, ...token } as TokenResponse;
  }

  private async postToken(fields: Record<string, string>): Promise<Response> {
    try {
      return await this.fetchImpl(DROPBOX_TOKEN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ ...fields, client_id: this.appKey }).toString(),
      });
    } catch {
      throw new DropboxAuthError('network', 'Dropbox ist nicht erreichbar. Besteht eine Internetverbindung?');
    }
  }

  private accept(token: TokenResponse): void {
    this.accessToken = token.access_token;
    this.expiresAt = Date.now() + token.expires_in * 1000;
  }

  private forget(): void {
    this.accessToken = null;
    this.expiresAt = 0;
    this.storage.removeItem(AUTH_KEY);
    this.onChange();
  }
}

function isTemporary(status: number): boolean {
  return status === 429 || status >= 500;
}

/** Retry-After from Dropbox if given (capped), else the next step of the back-off. */
function retryDelay(response: Response, fallbackMs: number): number {
  const seconds = Number(response.headers.get('Retry-After'));
  return seconds > 0 ? Math.min(seconds * 1000, MAX_RETRY_AFTER_MS) : fallbackMs;
}
