'use strict';
document.getElementById('year').textContent = new Date().getFullYear();
// Ask any previously installed worker to pick up the cache-retirement script.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then(registrations =>
    Promise.all(registrations.map(registration => registration.update().catch(() => {})))
  ).catch(() => {});
}
