import { useCallback, useMemo, useState } from 'react';
import { ADMIN_LANGUAGES, AdminTextContext, DEFAULT_ADMIN_LANGUAGE, getAdminCopy } from './adminText';
import { logger } from '../../utils/logger';

const STORAGE_KEY = 'frioo:admin-language';

const readSavedLanguage = () => {
    try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        return ADMIN_LANGUAGES.includes(saved) ? saved : DEFAULT_ADMIN_LANGUAGE;
    } catch {
        return DEFAULT_ADMIN_LANGUAGE;
    }
};

const saveLanguage = (lang) => {
    try {
        window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (err) {
        logger.warn('Admin language could not be remembered on this device', err);
    }
};

export default function AdminTextProvider({ children }) {
    const [lang, setLang] = useState(readSavedLanguage);

    const toggleLanguage = useCallback(() => {
        setLang((current) => {
            const next = current === 'te' ? 'en' : 'te';
            saveLanguage(next);
            return next;
        });
    }, []);

    const value = useMemo(() => ({ lang, copy: getAdminCopy(lang), toggleLanguage }), [lang, toggleLanguage]);

    return <AdminTextContext.Provider value={value}>{children}</AdminTextContext.Provider>;
}
