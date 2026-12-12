// Cache only the application shell. No API requests or credentials are stored.
const key = "infiniti-markets-shell-1";
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const c = await caches.open(key);
      const url = new URL("./", self.location);
      const response = await fetch(url, { cache: "reload" });
      if (!response.ok) throw Error("App unavailable");
      const html = await response.clone().text();
      const files = Array.from(
        html.matchAll(/(?:src|href)="(\.\/assets\/[^"]+)"/g),
        (m) => m[1],
      );
      await c.addAll([...files, "./manifest.webmanifest", "./logo.svg"]);
      await c.put(url, response);
    })(),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(self.clients.claim()),
);
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (
    event.request.method !== "GET" ||
    !url.href.startsWith(self.registration.scope) ||
    url.search
  )
    return;
  const file = url.href.slice(self.registration.scope.length);
  if (
    !["", "index.html", "logo.svg", "manifest.webmanifest"].includes(file) &&
    !/^assets\/[\w.-]+\.(css|js)$/.test(file)
  )
    return;
  event.respondWith(
    (async () => {
      const c = await caches.open(key);
      const path = file === "index.html" ? "./" : url.href;
      try {
        const resp = await fetch(event.request);
        if (resp.ok) await c.put(path, resp.clone());
        return resp;
      } catch {
        return (await c.match(path)) || Response.error();
      }
    })(),
  );
});
