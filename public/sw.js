/* Convention Hub offline support.
   - Pages: try the network first, fall back to the saved copy (so the Hub opens with no wifi).
   - App files, fonts, maps, logos, the Tailwind script: serve the saved copy, refresh it in the background.
   - Never caches database calls (Supabase) — the app keeps its own offline copy of non-budget data. */
const VERSION = "hub-2026-12-16d";
const CORE = ["/", "/index.html", "/brand/convention-florida-2027.png", "/maps/conference-center.png", "/maps/resort-map.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.hostname.endsWith("supabase.co") || url.hostname.endsWith("supabase.in")) return;
  // Public pages that live outside the app (/vendors/, /miami/) are never cached as the Hub's offline copy.
  if (url.origin === self.location.origin && (url.pathname.startsWith("/vendors") || url.pathname.startsWith("/miami"))) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then((res) => { const copy = res.clone(); caches.open(VERSION).then((c) => c.put("/index.html", copy)); return res; })
      .catch(() => caches.match("/index.html")));
    return;
  }
  const cacheable = url.origin === self.location.origin || /fonts\.(googleapis|gstatic)\.com$|cdn\.tailwindcss\.com$/.test(url.hostname);
  if (!cacheable) return;
  e.respondWith(caches.open(VERSION).then((c) => c.match(req).then((hit) => {
    const net = fetch(req).then((res) => { if (res && (res.ok || res.type === "opaque")) c.put(req, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  })));
});
