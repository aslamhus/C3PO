import C3PO_Assets from "./Components/Views/C3PO/assets";
import { BASE_PATH } from "./config";
/**
 * Service Worker
 *
 * @type {ServiceWorkerGlobalScope} self
 */
const cacheName = "binary-decoder-cache-3.382";
self.addEventListener("activate", (event) => {
  console.log(`%c${cacheName} activating`, "color:green; font-weight:bold");

  // invalidate old cache
  event.waitUntil(
    caches
      .keys()
      .then((cacheKeys) => {
        return Promise.all(
          cacheKeys.map((key) => {
            if (key !== cacheName) {
              console.log("invalidate old cache", key);
              return caches.delete(key);
            }
          }),
        );
      })
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("install", (event) => {
  const filesToCache = [
    BASE_PATH,
    "./index.html",
    "./main.js",
    //   ...C3PO_Assets.images,
    ...C3PO_Assets.fx,
    ...C3PO_Assets.music,
    ...(BINARY_DECODER_CACHE_FILES ?? []),
    //   ...C3PO_Assets.fonts,
    // import all cached files
  ];
  console.log(`%c${cacheName} installing`, "color:orange; font-weight:bold");
  console.log("files to cache", filesToCache);
  event.waitUntil(
    caches.open(cacheName).then((cache) =>
      cache
        .addAll(
          filesToCache.map((url) => new Request(url, { cache: "no-cache" })),
        )
        .then((res) => {
          console.log("install success - cache files added");
        }),
    ),
  );
});

const putInCache = async (request, response) => {
  const cache = await caches.open(cacheName);
  await cache.put(request, response);
};

const cacheFirst = async ({ request, fallbackUrl }) => {
  // First try to get the resource from the cache.

  const cache = await caches.open(cacheName);
  const responseFromCache = await cache.match(request);
  // do not cache api requests

  if (responseFromCache) {
    return responseFromCache;
  }

  // If the response was not found in the cache,
  // try to get the resource from the network.
  try {
    const responseFromNetwork = await fetch(request);
    if (
      request?.url.includes("backend/api") ||
      request?.url.includes("hot-update") ||
      request.url.includes("sockjs-node") ||
      request.url.includes("webpack-dev-server")
    ) {
      // console.info("do not cache request", request?.url);
      return responseFromNetwork;
    }
    // console.log("asset received, put in cache", request?.url, { request });
    // If the network request succeeded, clone the response:
    // - put one copy in the cache, for the next time
    // - return the original to the app
    // Cloning is needed because a response can only be consumed once.
    putInCache(request, responseFromNetwork.clone());
    return responseFromNetwork;
  } catch (error) {
    // If the network request failed,
    // get the fallback response from the cache.
    const fallbackResponse = await caches.match(fallbackUrl);
    if (fallbackResponse) {
      return fallbackResponse;
    }
    // When even the fallback response is not available,
    // there is nothing we can do, but we must always
    // return a Response object.
    return new Response("Network error happened", {
      status: 408,
      headers: { "Content-Type": "text/plain" },
    });
  }
};

self.addEventListener("fetch", (event) => {
  event.respondWith(
    cacheFirst({
      request: event.request,
      fallbackUrl: "/index.html", // TODO: should be a fallback.html file
    }),
  );
});
// listen to the client
self.addEventListener("message", (event) => {
  if (event.data?.action === "skipWaiting") {
    // console.log("skip waiting!");
    self.skipWaiting();
  }
});
