// Keep all account data and redirects on the network. No Cache Storage.
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.mode !== "navigate" || request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || /^\/(api|auth)(\/|$)/.test(url.pathname)) return;
  event.respondWith(fetch(request).catch(() => new Response(
    `<!doctype html><html lang="en"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>BriefCheck · Offline</title>
    <style>body{margin:20vh auto;padding:24px;max-width:24rem;font:17px/1.5 system-ui;background:#fbfaf8;color:#172521}a{color:#006749}</style>
    <h1>BriefCheck</h1><p>You’re offline. Reconnect to view your campaigns.</p>
    <a href="">Try again</a></html>`,
    { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } }
  )));
});
