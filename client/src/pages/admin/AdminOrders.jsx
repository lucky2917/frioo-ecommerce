import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { fetchWithTimeout } from '../../lib/http';
import { API_BASE_URL } from '../../config/constants';
import { logger } from '../../utils/logger';
import { notify } from '../../lib/feedbackStore';
import { formatOrderAmount } from '../../utils/orderStatus';
import { AdminPage, SearchInput, ConfirmDialog } from '../../components/admin/ui';
import { useAdminText } from '../../components/admin/adminText';

const STATUS_FLOW = ['pending', 'confirmed', 'preparing', 'ready', 'out-for-delivery', 'delivered'];
const FINAL_STATUSES = ['delivered', 'cancelled'];
const ITEMS_ON_CARD = 4;

const isDelivery = (order) => order.order_type === 'delivery';
const isFinal = (order) => FINAL_STATUSES.includes(order.status);
const customerName = (order) => order.customer_name || order.profiles?.full_name || 'Guest';
const customerPhone = (order) => order.customer_phone || order.profiles?.phone_number || null;
const hasLocation = (order) => order.customer_lat != null && order.customer_lng != null;

const dialablePhone = (phone) => (phone || '').replace(/[^\d+]/g, '');

const displayPhone = (phone) => {
    const digits = (phone || '').replace(/\D/g, '');
    const local = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
    return local.length === 10 ? `+91 ${local.slice(0, 5)} ${local.slice(5)}` : phone;
};

const parseItems = (raw) => {
    if (Array.isArray(raw)) return raw;
    if (typeof raw !== 'string') return [];
    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
        logger.warn('Order items could not be read', err);
        return [];
    }
};

const nextStatusFor = (order) => {
    if (order.status === 'ready') return isDelivery(order) ? 'out-for-delivery' : 'delivered';
    const index = STATUS_FLOW.indexOf(order.status);
    if (index < 0 || index >= STATUS_FLOW.length - 1) return null;
    return STATUS_FLOW[index + 1];
};

const laterStatuses = (order) => {
    const index = STATUS_FLOW.indexOf(order.status);
    if (index < 0) return [];
    return STATUS_FLOW.slice(index + 1).filter((status) => isDelivery(order) || status !== 'out-for-delivery');
};

const pickupAware = (order, status) => (status === 'delivered' && !isDelivery(order) ? 'pickedUp' : status);

const isToday = (date) => {
    const now = new Date();
    return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth() && date.getDate() === now.getDate();
};

const placedAt = (value) => {
    const date = new Date(value);
    const time = date.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
    return isToday(date) ? time : `${date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}, ${time}`;
};

const mapUrl = (order) => {
    if (hasLocation(order)) {
        return `https://www.google.com/maps/dir/?api=1&destination=${order.customer_lat},${order.customer_lng}`;
    }
    return order.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(order.address)}` : null;
};

const itemCustomisations = (item) => {
    const preferences = item.preferences || {};
    return {
        exclusions: preferences.exclusions || [],
        removed: preferences.removedIngredients || [],
        note: preferences.note || ''
    };
};

const Icon = ({ path }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={path} />
    </svg>
);

const ICON_PHONE = 'M5.2 3.5h3.1l1.6 4.2-2 1.3a11 11 0 0 0 5.1 5.1l1.3-2 4.2 1.6v3.1a2 2 0 0 1-2.2 2A16.2 16.2 0 0 1 3.2 5.7a2 2 0 0 1 2-2.2z';
const ICON_MAP = 'M12 21.2s-7-6.2-7-11.6a7 7 0 0 1 14 0c0 5.4-7 11.6-7 11.6zM12 12.1a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z';
const ICON_NEXT = 'M5 12h14M13 6l6 6-6 6';
const ICON_TRUCK = 'M3 6.5h10v9.5H3zM13 9.5h4l4 4v2.5h-8M5 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0M15 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0';
const ICON_BAG = 'M6 8h12l-1 12H7L6 8zM9 8V6a3 3 0 0 1 6 0v2';

function OrderCard({ order, copy, expanded, busy, onToggle, onSetStatus, onAskCancel }) {
    const items = parseItems(order.items);
    const name = customerName(order);
    const phone = customerPhone(order);
    const next = nextStatusFor(order);
    const map = isDelivery(order) ? mapUrl(order) : null;
    const shownItems = expanded ? items : items.slice(0, ITEMS_ON_CARD);
    const hiddenCount = items.length - shownItems.length;
    const subtotal = (order.total_amount || 0) + (order.discount || 0);
    const usedCredits = order.credits_applied_paise > 0;
    const later = laterStatuses(order);

    return (
        <article className={`ao-card ao-card--${order.status}`}>
            <header className="ao-top">
                <div className="ao-top-left">
                    <span className="ao-num">#{order.id}</span>
                    <span className={`ao-status ao-status--${order.status}`}>{copy.status[pickupAware(order, order.status)]}</span>
                </div>
                <span className="ao-amount">₹{formatOrderAmount(order.total_amount)}</span>
            </header>

            <div className="ao-who">
                <span className="ao-name">{name}</span>
                <span className="ao-meta">
                    <span className="ao-kind">
                        <Icon path={isDelivery(order) ? ICON_TRUCK : ICON_BAG} />
                        {isDelivery(order) ? copy.delivery : copy.pickup}
                    </span>
                    <span>{placedAt(order.created_at)}</span>
                    {isDelivery(order) && order.distance > 0 && <span>{Number(order.distance).toFixed(1)} km</span>}
                </span>
            </div>

            <ul className="ao-items">
                {shownItems.map((item, index) => {
                    const custom = itemCustomisations(item);
                    return (
                        <li key={`${item.id ?? item.title}-${index}`} className="ao-item">
                            <span className="ao-qty">{item.qty || 1} ×</span>
                            <span className="ao-item-text">
                                <span className="ao-item-title">{item.title}</span>
                                {item.variant && item.variant !== 'Standard' && <span className="ao-variant">{item.variant}</span>}
                                {custom.exclusions.length > 0 && <span className="ao-warn">{copy.allergies}: {custom.exclusions.join(', ')}</span>}
                                {custom.removed.length > 0 && <span className="ao-warn">{copy.removeIngredients}: {custom.removed.join(', ')}</span>}
                                {custom.note && <span className="ao-warn">{copy.itemNote}: {custom.note}</span>}
                            </span>
                        </li>
                    );
                })}
                {hiddenCount > 0 && (
                    <li>
                        <button type="button" className="ao-link" onClick={onToggle}>{copy.moreItems(hiddenCount)}</button>
                    </li>
                )}
            </ul>

            {order.notes && <p className="ao-note"><strong>{copy.customerNote}:</strong> {order.notes}</p>}

            {isDelivery(order) && order.address && <p className="ao-address">{order.address}</p>}

            {usedCredits && (
                <p className={`ao-collect${order.amount_due_paise === 0 ? ' ao-collect--nil' : ''}`}>
                    {order.amount_due_paise === 0 ? copy.paidByCredits : copy.collectAmount((order.amount_due_paise / 100).toFixed(0))}
                </p>
            )}

            <div className={`ao-actions${map ? ' ao-actions--map' : ''}${next ? '' : ' ao-actions--final'}`}>
                {phone ? (
                    <a className="ao-btn ao-btn--call" href={`tel:${dialablePhone(phone)}`} aria-label={copy.callCustomer(name)}>
                        <Icon path={ICON_PHONE} />
                        <span>{copy.call}</span>
                    </a>
                ) : (
                    <span className="ao-btn ao-btn--off" aria-disabled="true">{copy.noPhone}</span>
                )}
                {map && (
                    <a className="ao-btn ao-btn--map" href={map} target="_blank" rel="noopener noreferrer" aria-label={copy.mapFor(name)}>
                        <Icon path={ICON_MAP} />
                        <span>{copy.map}</span>
                    </a>
                )}
                {next && (
                    <button type="button" className="ao-btn ao-btn--next" onClick={() => onSetStatus(order, next)} disabled={busy} aria-busy={busy}>
                        {busy ? <span className="adm-spin" aria-hidden="true" /> : <Icon path={ICON_NEXT} />}
                        <span>{copy.nextAction[pickupAware(order, next)]}</span>
                    </button>
                )}
            </div>

            <button type="button" className="ao-toggle" onClick={onToggle} aria-expanded={expanded}>
                {expanded ? copy.hideDetails : copy.details}
            </button>

            {expanded && (
                <div className="ao-details">
                    <dl className="ao-facts">
                        {phone && (<><dt>{copy.call}</dt><dd><a href={`tel:${dialablePhone(phone)}`}>{displayPhone(phone)}</a></dd></>)}
                        {order.profiles?.email && (<><dt>{copy.email}</dt><dd>{order.profiles.email}</dd></>)}
                        {order.address && (<><dt>{copy.address}</dt><dd>{order.address}</dd></>)}
                        {order.distance > 0 && (<><dt>{copy.distance}</dt><dd>{Number(order.distance).toFixed(1)} km</dd></>)}
                    </dl>

                    {(order.discount > 0 || usedCredits) && (
                        <div className="ao-bill">
                            <span className="ao-bill-title">{copy.bill}</span>
                            {order.discount > 0 && (
                                <>
                                    <div className="ao-bill-line"><span>{copy.subtotal}</span><span>₹{formatOrderAmount(subtotal)}</span></div>
                                    <div className="ao-bill-line ao-bill-off"><span>{copy.discount}{order.coupon_code ? ` (${order.coupon_code})` : ''}</span><span>−₹{formatOrderAmount(order.discount)}</span></div>
                                </>
                            )}
                            <div className="ao-bill-line ao-bill-total"><span>{copy.total}</span><span>₹{formatOrderAmount(order.total_amount)}</span></div>
                            {usedCredits && (
                                <>
                                    <div className="ao-bill-line ao-bill-off"><span>{copy.creditsUsed}</span><span>−₹{(order.credits_applied_paise / 100).toFixed(0)}</span></div>
                                    <div className="ao-bill-line ao-bill-total"><span>{copy.toCollect}</span><span>₹{(order.amount_due_paise / 100).toFixed(0)}</span></div>
                                </>
                            )}
                        </div>
                    )}

                    {!isFinal(order) && (
                        <div className="ao-manage">
                            {later.length > 1 && (
                                <label className="ao-change">
                                    <span>{copy.changeStatus}</span>
                                    <select
                                        className="adm-select"
                                        value=""
                                        disabled={busy}
                                        onChange={(event) => event.target.value && onSetStatus(order, event.target.value)}
                                    >
                                        <option value="">{copy.status[pickupAware(order, order.status)]}</option>
                                        {later.map((status) => (
                                            <option key={status} value={status}>{copy.status[pickupAware(order, status)]}</option>
                                        ))}
                                    </select>
                                </label>
                            )}
                            <button type="button" className="ao-cancel" onClick={() => onAskCancel(order)} disabled={busy}>
                                {copy.cancelOrder}
                            </button>
                        </div>
                    )}
                </div>
            )}
        </article>
    );
}

export default function AdminOrders() {
    const { copy } = useAdminText();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadFailed, setLoadFailed] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [category, setCategory] = useState('active');
    const [expanded, setExpanded] = useState(() => new Set());
    const [updatingId, setUpdatingId] = useState(null);
    const [cancelTarget, setCancelTarget] = useState(null);

    const fetchOrders = useCallback(async () => {
        try {
            const { data, error } = await supabase
                .from('orders')
                .select('*, profiles (full_name, phone_number, email)')
                .order('created_at', { ascending: false });
            if (error) throw error;
            setOrders(data || []);
            setLoadFailed(false);
        } catch (err) {
            logger.error('Error fetching orders:', err);
            setLoadFailed(true);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void fetchOrders();
        const channel = supabase
            .channel('admin-orders')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, fetchOrders)
            .subscribe();
        return () => supabase.removeChannel(channel);
    }, [fetchOrders]);

    const toggleExpanded = (orderId) => {
        setExpanded((current) => {
            const next = new Set(current);
            if (next.has(orderId)) next.delete(orderId);
            else next.add(orderId);
            return next;
        });
    };

    const setStatus = async (order, newStatus) => {
        if (updatingId !== null || order.status === newStatus) return false;
        const previousStatus = order.status;
        setUpdatingId(order.id);
        setOrders((current) => current.map((o) => (o.id === order.id ? { ...o, status: newStatus } : o)));

        try {
            const { data: { session } } = await supabase.auth.getSession();
            const res = await fetchWithTimeout(`${API_BASE_URL}/api/admin/orders/${order.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.access_token || ''}` },
                body: JSON.stringify({ status: newStatus })
            });
            if (!res.ok) {
                const body = await res.json().catch(() => null);
                throw new Error(body?.error?.message || `Status update failed with ${res.status}`);
            }
            notify.success(copy.statusSaved(copy.status[pickupAware(order, newStatus)]));
            return true;
        } catch (err) {
            logger.error('Order status update failed', err);
            setOrders((current) => current.map((o) => (o.id === order.id ? { ...o, status: previousStatus } : o)));
            notify.error(copy.statusFailed);
            return false;
        } finally {
            setUpdatingId(null);
        }
    };

    const confirmCancel = async () => {
        if (!cancelTarget) return;
        const cancelled = await setStatus(cancelTarget, 'cancelled');
        if (cancelled) setCancelTarget(null);
    };

    const counts = useMemo(() => {
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);
        return {
            active: orders.filter((o) => !isFinal(o)).length,
            done: orders.filter(isFinal).length,
            all: orders.length,
            fresh: orders.filter((o) => o.status === 'pending').length,
            preparing: orders.filter((o) => ['confirmed', 'preparing', 'ready'].includes(o.status)).length,
            onTheWay: orders.filter((o) => o.status === 'out-for-delivery').length,
            todaySales: orders
                .filter((o) => o.status !== 'cancelled' && new Date(o.created_at) >= startOfDay)
                .reduce((sum, o) => sum + (o.total_amount || 0), 0)
        };
    }, [orders]);

    const visibleOrders = useMemo(() => {
        const inCategory = orders.filter((o) => {
            if (category === 'active') return !isFinal(o);
            if (category === 'done') return isFinal(o);
            return true;
        });
        const query = searchTerm.trim().toLowerCase();
        if (!query) return inCategory;
        const digits = query.replace(/\D/g, '');
        return inCategory.filter((o) =>
            String(o.id).includes(query.replace('#', '')) ||
            customerName(o).toLowerCase().includes(query) ||
            (digits.length >= 3 && (customerPhone(o) || '').replace(/\D/g, '').includes(digits)) ||
            (o.address || '').toLowerCase().includes(query)
        );
    }, [orders, category, searchTerm]);

    const tabs = [
        { key: 'active', label: copy.tabActive, count: counts.active },
        { key: 'done', label: copy.tabDone, count: counts.done },
        { key: 'all', label: copy.tabAll, count: counts.all }
    ];

    return (
        <AdminPage title={copy.ordersTitle}>
            <div className="ao-summary" aria-live="polite">
                <span className={`ao-chip ao-chip--new${counts.fresh > 0 ? ' ao-chip--alert' : ''}`}>{copy.summaryNew} <b>{counts.fresh}</b></span>
                <span className="ao-chip">{copy.summaryPreparing} <b>{counts.preparing}</b></span>
                <span className="ao-chip">{copy.summaryOnTheWay} <b>{counts.onTheWay}</b></span>
                <span className="ao-chip ao-chip--money">{copy.summaryToday} <b>₹{formatOrderAmount(counts.todaySales)}</b></span>
            </div>

            <div className="ao-bar">
                <div className="ao-tabs" role="tablist">
                    {tabs.map(({ key, label, count }) => (
                        <button
                            key={key}
                            type="button"
                            role="tab"
                            aria-selected={category === key}
                            className={`ao-tab${category === key ? ' active' : ''}`}
                            onClick={() => setCategory(key)}
                        >
                            {label} <span className="ao-tab-count">{count}</span>
                        </button>
                    ))}
                </div>
                <SearchInput value={searchTerm} onChange={setSearchTerm} placeholder={copy.searchPlaceholder} ariaLabel={copy.searchLabel} />
            </div>

            {loadFailed ? (
                <div className="ao-empty" role="alert">
                    <p className="ao-empty-title">{copy.loadFailed}</p>
                    <button type="button" className="adm-btn adm-btn-primary" onClick={() => { setLoading(true); void fetchOrders(); }}>{copy.retry}</button>
                </div>
            ) : loading ? (
                <div className="ao-list" aria-busy="true">
                    {[0, 1, 2].map((key) => (
                        <div key={key} className="ao-card ao-card--skeleton">
                            <div className="adm-skel-line" style={{ width: '45%', height: 18 }} />
                            <div className="adm-skel-line" style={{ width: '70%' }} />
                            <div className="adm-skel-line" style={{ width: '100%', height: 48 }} />
                        </div>
                    ))}
                </div>
            ) : visibleOrders.length === 0 ? (
                <div className="ao-empty">
                    <p className="ao-empty-title">{searchTerm ? copy.emptySearch : copy.emptyActive}</p>
                    <p className="ao-empty-text">{searchTerm ? copy.emptySearchSub : copy.emptyActiveSub}</p>
                </div>
            ) : (
                <div className="ao-list">
                    {visibleOrders.map((order) => (
                        <OrderCard
                            key={order.id}
                            order={order}
                            copy={copy}
                            expanded={expanded.has(order.id)}
                            busy={updatingId === order.id}
                            onToggle={() => toggleExpanded(order.id)}
                            onSetStatus={setStatus}
                            onAskCancel={setCancelTarget}
                        />
                    ))}
                </div>
            )}

            <ConfirmDialog
                open={Boolean(cancelTarget)}
                title={copy.cancelTitle}
                message={cancelTarget ? `${copy.orderNumber(cancelTarget.id)}, ${customerName(cancelTarget)}. ${copy.cancelMessage}` : ''}
                confirmLabel={copy.cancelConfirm}
                cancelLabel={copy.dialogBack}
                loading={updatingId !== null}
                onConfirm={confirmCancel}
                onCancel={() => setCancelTarget(null)}
            />

            <style>{`
                .ao-summary { display: flex; flex-wrap: wrap; gap: var(--fr-s2); margin: calc(var(--fr-s2) * -1) 0 var(--fr-s4); }
                .ao-chip { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: var(--fr-r-pill); background: var(--adm-surface); border: 1px solid var(--adm-border); font-size: 0.875rem; color: var(--adm-text-2); line-height: 1.3; }
                .ao-chip b { color: var(--adm-text); font-weight: var(--fr-fw-bold); font-variant-numeric: tabular-nums; }
                .ao-chip--alert { background: #FFF4DA; border-color: #F4CF7A; color: #6B4A00; }
                .ao-chip--alert b { color: #6B4A00; }
                .ao-chip--money { margin-left: auto; }

                .ao-bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--fr-s3); margin-bottom: var(--fr-s4); }
                .ao-bar .adm-search { flex: 1 1 240px; }
                .ao-tabs { display: inline-flex; padding: 4px; gap: 4px; background: var(--adm-surface-2); border-radius: var(--fr-r-pill); }
                .ao-tab { display: inline-flex; align-items: center; gap: 6px; min-height: 40px; padding: 0 var(--fr-s4); border: none; border-radius: var(--fr-r-pill); background: none; font-family: var(--fr-font-sans); font-size: 0.9375rem; font-weight: var(--fr-fw-medium); color: var(--adm-text-2); cursor: pointer; }
                .ao-tab.active { background: var(--adm-surface); color: var(--adm-text); box-shadow: var(--fr-elev-1); }
                .ao-tab:focus-visible { outline: 2px solid var(--fr-brand); outline-offset: 2px; }
                .ao-tab-count { min-width: 22px; padding: 0 6px; border-radius: var(--fr-r-pill); background: var(--adm-surface-2); font-size: 0.8125rem; text-align: center; font-variant-numeric: tabular-nums; }
                .ao-tab.active .ao-tab-count { background: var(--fr-brand-tint); color: var(--fr-brand); }

                .ao-list { display: grid; gap: var(--fr-s3); grid-template-columns: repeat(auto-fill, minmax(min(100%, 380px), 1fr)); align-items: start; }

                .ao-card { position: relative; display: flex; flex-direction: column; gap: 10px; padding: 14px 14px 10px; background: var(--adm-surface); border: 1px solid var(--adm-border); border-left: 5px solid var(--adm-border-strong); border-radius: var(--fr-r-card); }
                .ao-card--pending { border-left-color: #E8A400; box-shadow: 0 0 0 1px #F4CF7A inset; }
                .ao-card--confirmed, .ao-card--preparing { border-left-color: var(--fr-info); }
                .ao-card--ready, .ao-card--out-for-delivery { border-left-color: var(--fr-brand); }
                .ao-card--delivered { border-left-color: var(--fr-success); }
                .ao-card--cancelled { border-left-color: var(--fr-danger); opacity: 0.85; }
                .ao-card--skeleton { gap: 12px; }

                .ao-top { display: flex; align-items: center; justify-content: space-between; gap: var(--fr-s2); }
                .ao-top-left { display: flex; align-items: center; gap: var(--fr-s2); min-width: 0; flex-wrap: wrap; }
                .ao-num { font-size: 0.9375rem; font-weight: var(--fr-fw-bold); color: var(--adm-text); font-variant-numeric: tabular-nums; }
                .ao-status { padding: 3px 10px; border-radius: var(--fr-r-pill); font-size: 0.8125rem; font-weight: var(--fr-fw-bold); line-height: 1.35; background: var(--adm-surface-2); color: var(--adm-text-2); }
                .ao-status--pending { background: #FFF4DA; color: #6B4A00; }
                .ao-status--confirmed, .ao-status--preparing { background: var(--fr-info-tint); color: var(--fr-info); }
                .ao-status--ready, .ao-status--out-for-delivery { background: var(--fr-brand-tint); color: var(--fr-brand); }
                .ao-status--delivered { background: #E3F4EA; color: var(--fr-success); }
                .ao-status--cancelled { background: #FBE6E3; color: var(--fr-danger); }
                .ao-amount { font-size: 1.125rem; font-weight: var(--fr-fw-bold); color: var(--adm-text); font-variant-numeric: tabular-nums; white-space: nowrap; }

                .ao-who { display: flex; flex-direction: column; gap: 2px; }
                .ao-name { font-size: 1rem; font-weight: var(--fr-fw-bold); color: var(--adm-text); line-height: 1.35; }
                .ao-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; font-size: 0.8125rem; color: var(--adm-text-2); }
                .ao-kind { display: inline-flex; align-items: center; gap: 4px; font-weight: var(--fr-fw-medium); color: var(--adm-text); }
                .ao-kind svg { width: 16px; height: 16px; }

                .ao-items { list-style: none; margin: 0; padding: 10px 12px; display: flex; flex-direction: column; gap: 6px; background: var(--adm-canvas); border-radius: var(--fr-r-control); }
                .ao-item { display: flex; gap: 8px; font-size: 0.9375rem; line-height: 1.4; color: var(--adm-text); }
                .ao-qty { flex-shrink: 0; min-width: 30px; font-weight: var(--fr-fw-bold); color: var(--fr-brand); font-variant-numeric: tabular-nums; }
                .ao-item-text { display: flex; flex-direction: column; min-width: 0; }
                .ao-item-title { font-weight: var(--fr-fw-medium); }
                .ao-variant { font-size: 0.8125rem; color: var(--adm-text-2); }
                .ao-warn { font-size: 0.8125rem; font-weight: var(--fr-fw-medium); color: #8A4B00; }
                .ao-link { padding: 0; border: none; background: none; font-family: inherit; font-size: 0.875rem; font-weight: var(--fr-fw-bold); color: var(--fr-brand); cursor: pointer; }

                .ao-note { margin: 0; padding: 8px 12px; border-radius: var(--fr-r-control); background: #FFF4DA; font-size: 0.875rem; line-height: 1.45; color: #5A3E00; }
                .ao-address { margin: 0; font-size: 0.875rem; line-height: 1.45; color: var(--adm-text-2); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
                .ao-collect { margin: 0; align-self: flex-start; padding: 4px 10px; border-radius: var(--fr-r-pill); background: #FFF4DA; font-size: 0.875rem; font-weight: var(--fr-fw-bold); color: #6B4A00; }
                .ao-collect--nil { background: var(--fr-brand-tint); color: var(--fr-brand); }

                .ao-actions { display: grid; grid-template-columns: 1fr 2fr; gap: 8px; }
                .ao-actions--map { grid-template-columns: 1fr 1fr 2fr; }
                .ao-actions--final { grid-template-columns: 1fr; }
                .ao-actions--final.ao-actions--map { grid-template-columns: 1fr 1fr; }
                .ao-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 48px; padding: 6px 10px; border-radius: var(--fr-r-control); border: 1.5px solid transparent; font-family: var(--fr-font-sans); font-size: 0.9375rem; font-weight: var(--fr-fw-bold); line-height: 1.2; text-align: center; text-decoration: none; cursor: pointer; transition: transform var(--fr-dur-instant) var(--fr-ease-standard), background var(--fr-dur-quick) var(--fr-ease-standard); }
                .ao-btn:active { transform: scale(0.97); }
                .ao-btn:focus-visible { outline: 3px solid var(--fr-brand); outline-offset: 2px; }
                .ao-btn svg { flex-shrink: 0; }
                .ao-btn--call { background: #E3F4EA; border-color: #9FD3B4; color: #13683B; }
                .ao-btn--map { background: var(--adm-surface); border-color: var(--adm-border-strong); color: var(--adm-text); }
                .ao-btn--next { background: var(--fr-brand); color: #FFFFFF; }
                .ao-btn--next:disabled { opacity: 0.7; cursor: default; }
                .ao-btn--off { background: var(--adm-surface-2); color: var(--adm-text-3); cursor: default; }

                .ao-toggle { align-self: center; min-height: 36px; padding: 0 var(--fr-s4); border: none; background: none; font-family: var(--fr-font-sans); font-size: 0.875rem; font-weight: var(--fr-fw-bold); color: var(--adm-text-2); cursor: pointer; }
                .ao-toggle:focus-visible { outline: 2px solid var(--fr-brand); outline-offset: 2px; border-radius: var(--fr-r-control); }

                .ao-details { display: flex; flex-direction: column; gap: var(--fr-s3); padding-top: var(--fr-s3); border-top: 1px solid var(--adm-border); }
                .ao-facts { display: grid; grid-template-columns: auto 1fr; gap: 6px 14px; margin: 0; font-size: 0.875rem; line-height: 1.45; }
                .ao-facts dt { color: var(--adm-text-2); }
                .ao-facts dd { margin: 0; color: var(--adm-text); word-break: break-word; }
                .ao-facts a { color: var(--fr-brand); font-weight: var(--fr-fw-bold); text-decoration: none; }
                .ao-bill { display: flex; flex-direction: column; gap: 4px; font-size: 0.875rem; }
                .ao-bill-title { font-weight: var(--fr-fw-bold); color: var(--adm-text); }
                .ao-bill-line { display: flex; justify-content: space-between; gap: var(--fr-s3); color: var(--adm-text); font-variant-numeric: tabular-nums; }
                .ao-bill-off { color: var(--fr-success); }
                .ao-bill-total { font-weight: var(--fr-fw-bold); border-top: 1px solid var(--adm-border); padding-top: 4px; }
                .ao-manage { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: var(--fr-s3); }
                .ao-change { display: flex; flex-direction: column; gap: 4px; flex: 1 1 180px; font-size: 0.8125rem; font-weight: var(--fr-fw-medium); color: var(--adm-text-2); }
                .ao-cancel { min-height: 44px; padding: 0 var(--fr-s4); border: 1.5px solid #E7B1A8; border-radius: var(--fr-r-control); background: #FFF7F5; font-family: var(--fr-font-sans); font-size: 0.9375rem; font-weight: var(--fr-fw-bold); color: var(--fr-danger); cursor: pointer; }
                .ao-cancel:disabled { opacity: 0.6; cursor: default; }

                .ao-empty { display: flex; flex-direction: column; align-items: center; gap: var(--fr-s2); padding: var(--fr-s7) var(--fr-s4); text-align: center; background: var(--adm-surface); border: 1px dashed var(--adm-border-strong); border-radius: var(--fr-r-card); }
                .ao-empty-title { margin: 0; font-size: 1rem; font-weight: var(--fr-fw-bold); color: var(--adm-text); }
                .ao-empty-text { margin: 0; font-size: 0.875rem; color: var(--adm-text-2); }

                @media (max-width: 640px) {
                    .ao-bar { flex-direction: column; align-items: stretch; }
                    .ao-tabs { display: flex; }
                    .ao-tab { flex: 1; justify-content: center; padding: 0 var(--fr-s2); }
                    .ao-bar .adm-search { flex: 1 1 auto; }
                    .ao-chip--money { margin-left: 0; }
                    .ao-chip { padding: 5px 10px; font-size: 0.8125rem; }
                }

                @media (prefers-reduced-motion: reduce) {
                    .ao-btn { transition: none; }
                }
            `}</style>
        </AdminPage>
    );
}
