const cache = "linuxprep-40",
  files = [
    "./",
    "index.html",
    "icons.js",
    "app.js",
    "four.js",
    "four.css",
    "studio.js",
    "lab.js",
    "studio.css",
    "review.js",
    "reading.css",
    "style.css",
    "data.js",
    "tux.webp",
    "logo.png",
    "i180.png",
    "i192.png",
    "i512.png",
    "manifest.webmanifest",
    ...[500, 700, 800].map(
      (n) => "plus-jakarta-sans-latin-" + n + "-normal.woff2",
    ),
  ];
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(cache)
      .then((c) => c.addAll(files))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  if (e.request.method === "GET")
    e.respondWith(
      caches
        .open(cache)
        .then((c) => c.match(e.request, { ignoreSearch: true }))
        .then((r) => r || fetch(e.request)),
    );
});
