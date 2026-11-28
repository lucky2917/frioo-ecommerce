import { supabase } from './supabaseClient';
import { API_BASE_URL } from '../config/constants';
import { fetchWithTimeout } from './http';

export const STORE_SETTINGS_CHANGED_EVENT = 'frioo:store-settings-changed';

const SETTINGS_URL = `${API_BASE_URL}/api/admin/settings`;

const authHeaders = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Your session has expired. Sign in again.');
    return {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`
    };
};

const unwrap = async (response) => {
    const payload = await response.json().catch(() => null);
    if (!response.ok || payload?.success === false) {
        throw new Error(payload?.error?.message || 'Request failed');
    }
    return payload?.data ?? null;
};

export const announceStoreSettings = (settings) => {
    window.dispatchEvent(new CustomEvent(STORE_SETTINGS_CHANGED_EVENT, { detail: settings }));
};

export const storeSettingsApi = {
    async load() {
        const res = await fetchWithTimeout(SETTINGS_URL, { headers: await authHeaders() });
        return (await unwrap(res)).settings;
    },

    async update(changes) {
        const res = await fetchWithTimeout(SETTINGS_URL, {
            method: 'PATCH',
            headers: await authHeaders(),
            body: JSON.stringify(changes)
        });
        const { settings } = await unwrap(res);
        announceStoreSettings(settings);
        return settings;
    }
};
