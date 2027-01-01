const SW_URL = new URL(self.location.href);
const SW_VERSION = SW_URL.searchParams.get('v') || 'dev';
const STATIC_CACHE = `omniblocks-static-${SW_VERSION}`;
const DYNAMIC_CACHE = `omniblocks-dynamic-${SW_VERSION}`;
const ACTIVE_CACHES = new Set([STATIC_CACHE, DYNAMIC_CACHE]);

const toRel = p => p.replace(/^\//, '');
const toURL = p => new URL(toRel(p), self.registration.scope).toString();
const mapURLs = arr => arr.map(toURL);

const CORE_ASSETS = mapURLs([
    'offline.html',
    'favicon.ico',
    'Boxy-sad.svg'
]);

function isSameOrigin (url) {
    return url.origin === self.location.origin;
}

function isSWScript (url) {
    return isSameOrigin(url) && url.pathname === SW_URL.pathname;
}

function isHTMLPage (request) {
    const url = new URL(request.url);
    const pathname = url.pathname;

    return (
        request.mode === 'navigate' ||
        request.headers.get('accept')?.includes('text/html') ||
        pathname.endsWith('.html') ||
        pathname === '/' ||
        pathname.endsWith('/editor') ||
        pathname.endsWith('/fullscreen') ||
        pathname.endsWith('/embed')
    );
}

function isScript (request) {
    const pathname = new URL(request.url).pathname;
    return pathname.endsWith('.js') || pathname.endsWith('.mjs');
}

function isDynamicContent (request) {
    const url = new URL(request.url);

    return (
        url.pathname.includes('/api/') ||
        url.pathname.includes('/projects/') ||
        url.searchParams.has('project') ||
        request.headers.get('accept')?.includes('application/json')
    );
}

function normalizeURL (url) {
    const urlObj = new URL(url);
    let pathname = urlObj.pathname;

    if (pathname !== '/' && pathname.endsWith('/')) {
        pathname = pathname.slice(0, -1);
        urlObj.pathname = pathname;
    }

    const scopePath = new URL(self.registration.scope).pathname.replace(/\/+$/, '');
    if (pathname === (scopePath || '/')) {
        urlObj.pathname = `${scopePath}/index.html`;
        return urlObj.toString();
    }

    if (!pathname.includes('.')) {
        urlObj.pathname = `${pathname}.html`;
        return urlObj.toString();
    }

    return urlObj.toString();
}

async function getCachedResponse (request) {
    const url = new URL(request.url);
    const originalUrl = request.url;

    let response = await caches.match(request);

    if (!response && isSameOrigin(url) && isHTMLPage(request)) {
        const normalizedUrl = normalizeURL(originalUrl);
        if (normalizedUrl !== originalUrl) {
            response = await caches.match(normalizedUrl);
        }
    }

    if (!response && isSameOrigin(url) && url.pathname.endsWith('.html')) {
        const withoutHtml = new URL(originalUrl);
        withoutHtml.pathname = withoutHtml.pathname.replace(/\.html$/, '');
        response = await caches.match(withoutHtml.toString());
    }

    if (!response && url.search) {
        const withoutParams = `${url.origin}${url.pathname}`;
        response = await caches.match(withoutParams);
    }

    return response;
}

async function putInCache (cacheName, request, response) {
    if (!response) return;
    const isCacheable = (response.ok && response.status !== 206) || response.type === 'opaque';
    if (!isCacheable) return;

    try {
        const cache = await caches.open(cacheName);
        await cache.put(request, response.clone());
    } catch (err) {
        console.warn('[SW] Failed to store in cache:', request.url, err);
    }
}

async function staleWhileRevalidate (event, request, cacheName) {
    const cachedResponse = await getCachedResponse(request);

    const networkPromise = fetch(request)
        .then(async networkResponse => {
            await putInCache(cacheName, request, networkResponse);
            return networkResponse;
        })
        .catch(err => {
            if (cachedResponse) return cachedResponse;
            throw err;
        });

    if (cachedResponse) {
        event.waitUntil(networkPromise.catch(() => {}));
        return cachedResponse;
    }

    return networkPromise;
}

async function networkFirst (request, cacheName, options = {}) {
    const {fallbackToCacheOnNonOK = false} = options;

    try {
        const networkResponse = await fetch(request);

        if (networkResponse.ok && networkResponse.status !== 206) {
            await putInCache(cacheName, request, networkResponse);
            return networkResponse;
        }

        if (fallbackToCacheOnNonOK) {
            const cachedResponse = await getCachedResponse(request);
            if (cachedResponse) return cachedResponse;
        }

        return networkResponse;
    } catch (error) {
        const cachedResponse = await getCachedResponse(request);
        if (cachedResponse) return cachedResponse;
        throw error;
    }
}

async function handleRequest (event, request) {
    try {
        if (isHTMLPage(request)) {
            return await networkFirst(request, DYNAMIC_CACHE, {
                fallbackToCacheOnNonOK: true
            });
        }

        if (isScript(request)) {
            return await networkFirst(request, STATIC_CACHE, {
                fallbackToCacheOnNonOK: true
            });
        }

        if (isDynamicContent(request)) {
            return await networkFirst(request, DYNAMIC_CACHE);
        }

        return await staleWhileRevalidate(event, request, STATIC_CACHE);
    } catch (error) {
        console.error('[SW] Request failed:', request.url, error);
        return getOfflineFallback(request);
    }
}

async function getOfflineFallback (request) {
    if (isHTMLPage(request)) {
        const fallbackResponse =
            await getCachedResponse(new Request(toURL('editor.html'))) ||
            await getCachedResponse(new Request(toURL('editor'))) ||
            await getCachedResponse(new Request(toURL('index.html'))) ||
            await getCachedResponse(new Request(toURL('/'))) ||
            await getCachedResponse(new Request(toURL('offline.html')));

        if (fallbackResponse) {
            return fallbackResponse;
        }

        const editorUrl = toURL('editor.html');
        const faviconUrl = toURL('favicon.ico');
        const boxySadUrl = toURL('Boxy-sad.svg');

        return new Response(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Offline - OmniBlocks</title>
                <meta name="viewport" content="width=device-width, initial-scale=1">
                <style>
                    body {
                        font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
                        text-align: center;
                        padding: 2rem;
                        background: #1e1e1e;
                        color: white;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center;
                        min-height: 100vh;
                        margin: 0;
                    }
                    h1 { color: #59C0C0; margin-bottom: 1rem; }
                    p { line-height: 1.6; margin: 1rem 0; }
                    .images {
                        display: flex;
                        gap: 1rem;
                        margin: 2rem 0;
                        align-items: center;
                    }
                    .logo {
                        width: 80px;
                        height: 80px;
                        animation: bounce 2s infinite;
                    }
                    .boxy-sad {
                        width: 120px;
                        height: 120px;
                        animation: shake 0.5s ease-in-out infinite alternate;
                    }
                    @keyframes bounce {
                        0%, 100% { transform: translateY(0); }
                        50% { transform: translateY(-10px); }
                    }
                    @keyframes shake {
                        0% { transform: rotate(-5deg); }
                        100% { transform: rotate(5deg); }
                    }
                    button {
                        background: #59C0C0;
                        color: white;
                        border: none;
                        padding: 12px 24px;
                        border-radius: 6px;
                        cursor: pointer;
                        font-size: 1rem;
                        font-family: inherit;
                        transition: background-color 0.2s;
                        margin: 0.5rem;
                    }
                    button:hover {
                        background: #389499;
                    }
                </style>
            </head>
            <body>
                <h1>You're Offline</h1>
                <p>Sorry! OmniBlocks doesn't seem to be working offline right now.</p>
                <div class="images">
                    <img src="${faviconUrl}" alt="OmniBlocks Logo" class="logo">
                    <img src="${boxySadUrl}" alt="Boxy Sad" class="boxy-sad">
                </div>
                <button onclick="location.href='${editorUrl}'">Go to Editor</button>
                <button onclick="location.reload()">Try Again</button>
            </body>
            </html>
        `, {
            status: 200,
            statusText: 'OK',
            headers: {
                'Content-Type': 'text/html'
            }
        });
    }

    return new Response('Offline - Resource not available', {
        status: 503,
        statusText: 'Service Unavailable',
        headers: {
            'Content-Type': 'text/plain'
        }
    });
}

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(STATIC_CACHE)
            .then(cache => Promise.allSettled(
                CORE_ASSETS.map(url =>
                    cache.add(url).catch(err => {
                        console.warn('[SW] Failed to cache core asset:', url, err);
                    })
                )
            ))
            .then(() => self.skipWaiting())
            .catch(error => {
                console.error('[SW] Installation failed:', error);
            })
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys()
            .then(cacheNames => Promise.all(
                cacheNames.map(cacheName => {
                    if (!ACTIVE_CACHES.has(cacheName)) {
                        return caches.delete(cacheName);
                    }
                    return Promise.resolve();
                })
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', event => {
    const request = event.request;
    const url = new URL(request.url);

    if (request.method !== 'GET') return;
    if (!url.protocol.startsWith('http')) return;
    if (isSWScript(url)) return;
    if (request.headers.has('range')) return;

    event.respondWith(handleRequest(event, request));
});