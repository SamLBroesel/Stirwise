/** PKCE (RFC 7636) helpers: sign-in from the browser without a client secret (Spotify, Dropbox). */

export function base64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** A random string from the PKCE alphabet (43–128 characters allowed). */
export function createVerifier(
  random: (bytes: Uint8Array<ArrayBuffer>) => Uint8Array<ArrayBuffer>,
  length = 64,
): string {
  return base64Url(random(new Uint8Array(length))).slice(0, 128);
}

export async function challengeFor(verifier: string, crypto: SubtleCrypto): Promise<string> {
  const digest = await crypto.digest('SHA-256', new TextEncoder().encode(verifier));
  return base64Url(new Uint8Array(digest));
}
