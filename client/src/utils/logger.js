import * as Sentry from '@sentry/react';

const isDev = import.meta.env.DEV;

const DROPPED_CONNECTION = /^(Failed to fetch|Load failed|NetworkError when attempting to fetch resource|The network connection was lost)/i;

const isDroppedConnection = (value) =>
    value?.name === 'AbortError' || (value?.name === 'TypeError' && DROPPED_CONNECTION.test(value.message || ''));

const onlyDroppedConnections = (args) => {
    const errors = args.filter((arg) => arg instanceof Error || typeof arg?.name === 'string');
    return errors.length > 0 && errors.every(isDroppedConnection);
};

export const logger = {
    info: (message, ...args) => {
        if (isDev) {
            console.log(message, ...args);
        }
    },

    warn: (message, ...args) => {
        if (isDev) {
            console.warn(message, ...args);
        }
    },

    error: (message, ...args) => {
        if (isDev) {
            console.error(message, ...args);
        }
        if (!import.meta.env.PROD) return;
        if (onlyDroppedConnections(args)) {
            Sentry.addBreadcrumb({ category: 'network', level: 'warning', message });
            return;
        }
        Sentry.captureException(new Error(message), {
            extra: { args }
        });
    },

    debug: (message, ...args) => {
        if (isDev) {
            console.debug(message, ...args);
        }
    }
};
