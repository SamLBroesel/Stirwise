import { mount } from 'svelte';
import { registerSW } from 'virtual:pwa-register';
import App from './App.svelte';
import { captureDropboxRedirect } from './app/dropbox.svelte';
import './app.css';
import { browserLegacyStorage, removeLegacyStorage } from './lib/storage/legacyCleanup';

registerSW({ immediate: true });
// Leftovers from the old name "Kochbuch" and from Google Drive; harmless and quick when there are none.
void removeLegacyStorage(browserLegacyStorage());

// Before the app reads the address: take the answer of a Dropbox sign-in out of it.
captureDropboxRedirect();

const target = document.getElementById('app');
if (!target) throw new Error('Mount point #app missing');

export default mount(App, { target });
