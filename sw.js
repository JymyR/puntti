const CACHE_NAME = "puntti-v3";

const FILES_TO_CACHE = [

    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./manifest.json",
    "./icon-192.png",
    "./icon-512.png",
    "./chart.min.js",
    "./lucide.min.js"

];

self.addEventListener("install", function(event) {

    event.waitUntil(

        caches.open(CACHE_NAME)
            .then(function(cache) {

                return cache.addAll(FILES_TO_CACHE);

            })

    );

});

self.addEventListener("activate", function(event) {

    event.waitUntil(

        caches.keys().then(function(keys) {

            return Promise.all(

                keys.map(function(key) {

                    if (
                        key.startsWith("puntti-") &&
                        key !== CACHE_NAME
                    ) {

                        return caches.delete(key);

                    }

                })

            );

        }).then(function() {

            return self.clients.claim();

        })

    );

});

self.addEventListener("fetch", function(event) {

    if (
        event.request.method !== "GET" ||
        new URL(event.request.url).origin !== self.location.origin
    ) {

        return;

    }

    event.respondWith(

        fetch(event.request)

            .catch(function() {

                return caches.match(event.request)

                    .then(function(response) {

                        if (response) {

                            return response;

                        }

                        if (event.request.mode === "navigate") {

                            return caches.match("./index.html");

                        }

                        return Response.error();

                    });

            })

    );

});