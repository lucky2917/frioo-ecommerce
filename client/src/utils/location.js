export const PRECISE_ENOUGH_METERS = 30;
export const MAX_ACCEPTED_METERS = 150;
const EARLY_ACCEPT_AFTER_MS = 6000;
const SEARCH_WINDOW_MS = 15000;

export class LocationError extends Error {
    constructor(reason, accuracy = null) {
        super(`Location ${reason}`);
        this.name = 'LocationError';
        this.reason = reason;
        this.accuracy = accuracy;
    }
}

export const getPreciseLocation = () => new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
        reject(new LocationError('unsupported'));
        return;
    }

    let best = null;
    let settled = false;
    let watchId = null;
    const timers = [];

    const settle = (outcome) => {
        if (settled) return;
        settled = true;
        timers.forEach(clearTimeout);
        if (watchId !== null) navigator.geolocation.clearWatch(watchId);
        outcome();
    };

    const finishWithBest = () => settle(() => {
        if (!best) reject(new LocationError('unavailable'));
        else if (best.accuracy > MAX_ACCEPTED_METERS) reject(new LocationError('imprecise', best.accuracy));
        else resolve(best);
    });

    timers.push(setTimeout(() => {
        if (best && best.accuracy <= MAX_ACCEPTED_METERS) finishWithBest();
    }, EARLY_ACCEPT_AFTER_MS));
    timers.push(setTimeout(finishWithBest, SEARCH_WINDOW_MS));

    watchId = navigator.geolocation.watchPosition(
        (position) => {
            const fix = {
                lat: position.coords.latitude,
                lng: position.coords.longitude,
                accuracy: position.coords.accuracy
            };
            if (!best || fix.accuracy < best.accuracy) best = fix;
            if (fix.accuracy <= PRECISE_ENOUGH_METERS) finishWithBest();
        },
        (error) => {
            if (error.code === error.PERMISSION_DENIED) settle(() => reject(new LocationError('denied')));
        },
        { enableHighAccuracy: true, maximumAge: 0, timeout: SEARCH_WINDOW_MS }
    );
    if (settled) navigator.geolocation.clearWatch(watchId);
});

const formatDistance = (meters) => (meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${Math.round(meters)} m`);

const preciseLocationHint = () => {
    const agent = navigator.userAgent || '';
    if (/iphone|ipad/i.test(agent)) return 'On iPhone open Settings, Privacy & Security, Location Services, then your browser, and turn on Precise Location.';
    if (/android/i.test(agent)) return 'On Android open Settings, Location, and turn on Google Location Accuracy.';
    return 'Turn on precise location in your browser or device settings.';
};

export const describeLocationError = (error) => {
    switch (error?.reason) {
        case 'denied':
            return 'We need your location with every order. Allow location access for this site and try again.';
        case 'imprecise':
            return `Your phone shared only a rough location, about ${formatDistance(error.accuracy)} off. We need your exact spot to deliver. ${preciseLocationHint()}`;
        case 'unsupported':
            return 'This browser cannot share your location, and we save it with every order. Try another browser, or call or WhatsApp the store.';
        default:
            return 'We could not find your exact location. Turn on GPS or step near a window, then try again.';
    }
};
