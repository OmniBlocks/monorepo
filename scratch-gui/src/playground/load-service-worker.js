import log from '../lib/log';
import serviceWorker from '!!file-loader?name=sw.js!./service-worker.js';
import {FULL_VERSION} from '../lib/brand.js';

let loaded = false;
const actuallyLoadServiceWorker = () => {
    const version = encodeURIComponent(FULL_VERSION);
    const separator = serviceWorker.includes('?') ? '&' : '?';
    const swUrl = `${serviceWorker}${separator}v=${version}`;

    navigator.serviceWorker.register(swUrl, {updateViaCache: 'none'})
        .then(registration => {
            log.info('Service worker registered successfully:', registration);
            registration.update();

            registration.addEventListener('updatefound', () => {
                const newWorker = registration.installing;
                if (newWorker) {
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            log.info('New service worker available');

                            if (window.showUpdateNotification) {
                                window.showUpdateNotification();
                            }
                        }
                    });
                }
            });
        })
        .catch(err => {
            log.error('Service worker registration failed:', err);
        });
};

const loadServiceWorker = () => {
    if (
        process.env.ENABLE_SERVICE_WORKER &&
        // there are weird browser extensions / configuration people can apply that leave:
        // `'serviceWorker' in navigator` as true, but register() is not a function. so we should guard
        // against those weird scenarios. Example is Windscribe's "Worker Block" option.
        navigator.serviceWorker &&
        typeof navigator.serviceWorker.register === 'function' &&
        !loaded
    ) {
        loaded = true;
        if (document.readyState === 'complete') {
            actuallyLoadServiceWorker();
        } else {
            window.addEventListener('load', actuallyLoadServiceWorker);
        }
    } else if (!('serviceWorker' in navigator)) {
        log.warn('Service workers are not supported in this browser');
    } else if (process.env.NODE_ENV !== 'production' && !process.env.ENABLE_SERVICE_WORKER) {
        log.info('Service worker disabled in development mode. Set ENABLE_SERVICE_WORKER=true to enable.');
    }
};

// Function to check if the app is running offline
const isOffline = () => {
    return !navigator.onLine;
};

// Function to show offline status
const showOfflineStatus = () => {
    if (window.showOfflineIndicator) {
        window.showOfflineIndicator(true);
    }
};

// Function to show online status
const showOnlineStatus = () => {
    if (window.showOfflineIndicator) {
        window.showOfflineIndicator(false);
    }
};

// Listen for online/offline events
if (typeof window !== 'undefined') {
    window.addEventListener('online', () => {
        log.info('App is back online');
        showOnlineStatus();
    });
    
    window.addEventListener('offline', () => {
        log.info('App is offline');
        showOfflineStatus();
    });
    
    // Check initial state
    if (isOffline()) {
        showOfflineStatus();
    }
}

export {
    loadServiceWorker,
    isOffline
};
