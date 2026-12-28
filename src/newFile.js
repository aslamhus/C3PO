import { cacheName } from "./service-worker";

self.addEventListener("activate", (event) => {
  console.log(`${cacheName} activating`);

  // invalidate old cache
  //   event.waitUntil(
  //     caches.keys().then((keys) => {
  //       return Promise.all(
  //         keys.map((key) => {
  //           console.log("cache key", key);
  //           if (key !== cache_version) {
  //             return caches.delete(key);
  //           }
  //         }),
  //       );
  //     }),
  //   );
});
