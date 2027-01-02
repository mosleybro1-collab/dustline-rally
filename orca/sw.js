// The game moved to /games/orca/. This removes the old offline copy.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.delete('apex-orca-1').then(() => self.registration.unregister())));
