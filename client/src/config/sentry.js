import * as Sentry from '@sentry/react';

const LIVE_HOSTS = ['frioo.in', 'www.frioo.in', 'admin.frioo.in'];

export function initSentry() {
    if (!import.meta.env.VITE_SENTRY_DSN) {
        if (import.meta.env.DEV) console.warn('Sentry DSN not configured, client error tracking disabled');
        return;
    }

    Sentry.init({
        dsn: import.meta.env.VITE_SENTRY_DSN,

        enabled: import.meta.env.DEV || LIVE_HOSTS.includes(window.location.hostname),

        environment: import.meta.env.MODE || 'development',

        release: import.meta.env.VITE_COMMIT_SHA || `frioo-web@${import.meta.env.VITE_APP_VERSION || '1.0.0'}`,

        integrations: [
            Sentry.browserTracingIntegration(),

            Sentry.replayIntegration({
                maskAllText: true,
                blockAllMedia: true,
            }),
        ],

        tracesSampleRate: import.meta.env.MODE === 'production' ? 0.1 : 1.0,

        replaysSessionSampleRate: 0.1,
        replaysOnErrorSampleRate: 1.0,

        ignoreErrors: [
            /chrome-extension/,
            /moz-extension/,

            'NetworkError',
            'Failed to fetch',
            'Load failed',

            'cancelled',
            'aborted',
        ],

        beforeSend(event) {
            if (event.request && event.request.headers) {
                delete event.request.headers['Authorization'];
                delete event.request.headers['Cookie'];
            }

            if (event.request && event.request.data) {
                const sensitiveFields = ['password', 'token', 'creditCard', 'ssn'];
                sensitiveFields.forEach(field => {
                    if (event.request.data[field]) {
                        event.request.data[field] = '[REDACTED]';
                    }
                });
            }

            return event;
        },
    });

    if (import.meta.env.DEV) {
        console.log('✅ Sentry client error tracking initialized');
    }
}

export function setSentryUser(user) {
    Sentry.setUser({
        id: user?.id,
        email: user?.email,
        username: user?.user_metadata?.full_name,
    });
}

export function clearSentryUser() {
    Sentry.setUser(null);
}

export function captureError(error, context = {}) {
    Sentry.captureException(error, {
        tags: context.tags,
        extra: context.extra,
        level: context.level || 'error',
    });
}

export function captureMessage(message, level = 'info', context = {}) {
    Sentry.captureMessage(message, {
        level,
        tags: context.tags,
        extra: context.extra,
    });
}

export { Sentry };
