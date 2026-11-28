import { useCallback, useEffect, useState } from 'react';
import { ConfirmDialog } from './ui';
import { useAdminText } from './adminText';
import { STORE_SETTINGS_CHANGED_EVENT, storeSettingsApi } from '../../lib/storeSettingsApi';
import { notify } from '../../lib/feedbackStore';
import { logger } from '../../utils/logger';

export default function StoreStatusButton() {
    const { copy } = useAdminText();
    const [isOpen, setIsOpen] = useState(null);
    const [confirming, setConfirming] = useState(false);
    const [saving, setSaving] = useState(false);

    const loadStatus = useCallback(async () => {
        try {
            const settings = await storeSettingsApi.load();
            setIsOpen(Boolean(settings?.is_open));
        } catch (err) {
            logger.error('Store status load failed:', err);
        }
    }, []);

    useEffect(() => {
        void loadStatus();
        const applyChange = (event) => setIsOpen(Boolean(event.detail?.is_open));
        window.addEventListener(STORE_SETTINGS_CHANGED_EVENT, applyChange);
        return () => window.removeEventListener(STORE_SETTINGS_CHANGED_EVENT, applyChange);
    }, [loadStatus]);

    const handlePress = () => {
        if (isOpen === null) {
            void loadStatus();
            return;
        }
        setConfirming(true);
    };

    const applyToggle = async () => {
        setSaving(true);
        try {
            const settings = await storeSettingsApi.update({ is_open: !isOpen });
            const nowOpen = Boolean(settings?.is_open);
            setIsOpen(nowOpen);
            notify.success(nowOpen ? copy.storeOpenedDone : copy.storeClosedDone);
            setConfirming(false);
        } catch (err) {
            logger.error('Store open toggle failed:', err);
            notify.error(copy.storeChangeFailed);
        } finally {
            setSaving(false);
        }
    };

    const state = isOpen === null ? 'unknown' : isOpen ? 'open' : 'closed';
    const label = isOpen === null ? copy.storeLoading : isOpen ? copy.storeOpen : copy.storeClosed;

    return (
        <>
            <button
                type="button"
                className={`adm-store-btn adm-store-btn--${state}`}
                onClick={handlePress}
                aria-haspopup="dialog"
            >
                <span className="adm-store-dot" aria-hidden="true" />
                <span className="adm-store-label">{label}</span>
            </button>

            <ConfirmDialog
                open={confirming}
                title={isOpen ? copy.closeStoreTitle : copy.openStoreTitle}
                message={isOpen ? copy.closeStoreMessage : copy.openStoreMessage}
                confirmLabel={isOpen ? copy.closeStoreConfirm : copy.openStoreConfirm}
                cancelLabel={copy.dialogBack}
                tone={isOpen ? 'danger' : 'primary'}
                loading={saving}
                onConfirm={applyToggle}
                onCancel={() => setConfirming(false)}
            />

            <style>{`
                .adm-store-btn {
                    display: inline-flex;
                    align-items: center;
                    gap: var(--fr-s2);
                    min-height: 40px;
                    padding: 0 var(--fr-s4) 0 var(--fr-s3);
                    border: none;
                    border-radius: var(--fr-r-pill);
                    font-family: var(--fr-font-sans);
                    font-size: 0.9375rem;
                    font-weight: var(--fr-fw-bold);
                    line-height: 1.2;
                    white-space: nowrap;
                    cursor: pointer;
                    transition: background var(--fr-dur-quick) var(--fr-ease-standard), transform var(--fr-dur-instant) var(--fr-ease-standard);
                }
                .adm-store-btn:active { transform: scale(0.97); }
                .adm-store-btn:focus-visible { outline: 3px solid var(--fr-warm-tint); outline-offset: 2px; }
                .adm-store-btn--open { background: #1F9D5A; color: #FFFFFF; }
                .adm-store-btn--closed { background: var(--fr-danger); color: #FFFFFF; }
                .adm-store-btn--unknown { background: var(--adm-surface-2); color: var(--adm-text-2); }
                .adm-store-dot { width: 10px; height: 10px; border-radius: 50%; background: currentColor; box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.28); flex-shrink: 0; }
                .adm-store-btn--unknown .adm-store-dot { box-shadow: none; }
                @media (prefers-reduced-motion: reduce) { .adm-store-btn { transition: none; } }
            `}</style>
        </>
    );
}
