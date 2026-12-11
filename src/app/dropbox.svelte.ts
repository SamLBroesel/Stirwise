import { DropboxClient } from '../lib/dropbox/api';
import { AUTH_KEY, DropboxAuth, ownRedirect, type DropboxRedirect } from '../lib/dropbox/auth';
import { StirwiseFolder } from '../lib/dropbox/stirwiseFolder';

/**
 * The connection to Dropbox, where recipes and pictures live. Signing in leaves the app for the Dropbox page
 * once; afterwards a refresh token on this device lets the app sync in the background without asking again.
 * Cooking never depends on it: without a connection the cached recipes stay usable.
 */

/** A redirect from the Dropbox sign-in, taken from the address before the app starts (see captureRedirect). */
let captured: DropboxRedirect | null = null;

/**
 * Call before mounting the app: takes a Dropbox sign-in answer out of the address and shows the page the
 * sign-in started from. Answers to the Spotify sign-in (same redirect address) are left alone.
 */
export function captureDropboxRedirect(): void {
  const own = ownRedirect(location.search, localStorage);
  if (!own) return;
  captured = own.redirect;
  history.replaceState(null, '', location.pathname + own.returnHash);
}

class DropboxConnection {
  /** The app key comes from the build (VITE_DROPBOX_APP_KEY); without it there is no sync. */
  readonly configured = Boolean(import.meta.env.VITE_DROPBOX_APP_KEY);
  connected = $state(false);
  error = $state('');

  private readonly auth: DropboxAuth | null = null;
  private readonly folder: StirwiseFolder | null = null;

  constructor() {
    if (!this.configured) return;
    this.auth = new DropboxAuth(
      import.meta.env.VITE_DROPBOX_APP_KEY ?? '',
      this.redirectUri,
      localStorage,
      undefined,
      () => (this.connected = this.auth?.connected ?? false),
    );
    this.folder = new StirwiseFolder(new DropboxClient(this.auth));
    this.connected = this.auth.connected;
  }

  /** The address Dropbox sends the user back to; must be registered in the Dropbox app exactly like this. */
  get redirectUri(): string {
    return location.origin + location.pathname;
  }

  /** Finishes a sign-in coming back from Dropbox. True if the connection was made just now. */
  async init(): Promise<boolean> {
    // Sign-in finished in another tab (Android may open the redirect in the browser instead of the app).
    window.addEventListener('storage', (event) => {
      if (event.key === AUTH_KEY) this.connected = this.auth?.connected ?? false;
    });
    const redirect = captured;
    captured = null;
    if (!redirect || !this.auth) return false;
    try {
      await this.auth.completeLogin(redirect);
      this.error = '';
      return true;
    } catch (error) {
      this.error = error instanceof Error ? error.message : String(error);
      return false;
    }
  }

  /** Leaves the app for the Dropbox sign-in page; afterwards the app comes back to `returnHash`. */
  async connect(returnHash: string): Promise<void> {
    if (!this.auth) throw new Error('Kein Dropbox-App-Key konfiguriert (VITE_DROPBOX_APP_KEY).');
    location.assign(await this.auth.authorizeUrl(returnHash));
  }

  async disconnect(): Promise<void> {
    await this.auth?.disconnect();
    this.error = '';
  }

  /** The app folder in Dropbox; throws with a hint if there is no connection yet. */
  files(): StirwiseFolder {
    if (!this.folder) throw new Error('Kein Dropbox-App-Key konfiguriert (VITE_DROPBOX_APP_KEY).');
    if (!this.connected) {
      throw new Error('Noch nicht mit Dropbox verbunden. Bitte in den Einstellungen verbinden.');
    }
    return this.folder;
  }
}

export const dropbox = new DropboxConnection();
