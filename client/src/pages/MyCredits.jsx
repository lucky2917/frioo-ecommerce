import { useMemo, useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { notify } from '../lib/feedbackStore';
import { useAuth } from '../context/auth-context';
import PlanCatalogue from '../components/credits/PlanCatalogue';
import {
    useMyCredits, fetchPublicPlans, fetchMyRequests, createPlanRequest, cancelPlanRequest
} from '../hooks/useMyCredits';
import { rupees, formatDate, formatDateTime, signedRupees } from '../utils/creditFormat';
import { expiryNotice, groupByMonth, entryCopy, originLabel } from '../utils/creditExpiry';

export default function MyCredits() {
    const { user, profile } = useAuth();
    const { summary, history, loading, error, refresh } = useMyCredits({ withHistory: true });

    const [plans, setPlans] = useState([]);
    const [requests, setRequests] = useState([]);
    const [requestBusy, setRequestBusy] = useState(false);

    const loadRequests = useCallback(async () => {
        try { setRequests(await fetchMyRequests()); }
        catch { setRequests([]); }
    }, []);

    useEffect(() => {
        fetchPublicPlans().then(setPlans);
        if (user) void loadRequests();
    }, [user, loadRequests]);

    const openRequest = useMemo(
        () => requests.find(r => r.status === 'pending' || r.status === 'contacted') ?? null,
        [requests]
    );

    const submitRequest = async (body) => {
        setRequestBusy(true);
        try {
            const result = await createPlanRequest(body);
            if (result?.result?.status === 'already_open') {
                notify.info('You already have a request waiting with our team.');
            } else {
                notify.success('Request sent. Our team will call you shortly.');
            }
            await loadRequests();
        } catch (err) {
            notify.error(err.message || 'Could not send your request');
        } finally {
            setRequestBusy(false);
        }
    };

    const cancelRequest = async (requestId) => {
        setRequestBusy(true);
        try {
            await cancelPlanRequest(requestId);
            notify.success('Request cancelled');
            await loadRequests();
        } catch (err) {
            notify.error(err.message || 'Could not cancel the request');
        } finally {
            setRequestBusy(false);
        }
    };

    const lots = useMemo(() => summary?.lots ?? [], [summary]);

    const totals = useMemo(() => {
        const issued = lots.reduce((sum, lot) => sum + Number(lot.issued_paise || 0), 0);
        const bonus = lots.reduce((sum, lot) => sum + Math.max(0, Number(lot.issued_paise || 0) - Number(lot.paid_paise || 0)), 0);
        return { issued, bonus };
    }, [lots]);

    const grouped = useMemo(() => groupByMonth(history), [history]);
    const soonest = lots.length > 0 ? lots[0] : null;
    const soonestNotice = soonest ? expiryNotice(soonest.expires_at) : null;

    if (!user) {
        return (
            <main className="mc-page">
                <SEO title="My Frioo Credits" description="Your prepaid Frioo Credits balance, expiry and history." />
                <p className="mc-signin">Sign in to see your Frioo Credits.</p>
            </main>
        );
    }

    const available = Number(summary?.available_paise || 0);
    const suspended = summary?.status === 'suspended';

    return (
        <main className="mc-page">
            <SEO title="My Frioo Credits" description="Your prepaid Frioo Credits balance, expiry and history." />

            <header className="mc-head">
                <p className="mc-eyebrow">Frioo Credits</p>
                <h1 className="mc-title">My credits</h1>
            </header>

            {error && (
                <div className="mc-error" role="alert">
                    <span>We could not load your credits just now.</span>
                    <button type="button" onClick={refresh}>Try again</button>
                </div>
            )}

            {loading && !summary && <div className="mc-skeleton" aria-hidden="true" />}

            {!loading && summary && (
                <PlanCatalogue
                    plans={plans}
                    openRequest={openRequest}
                    phone={profile?.phone_number}
                    busy={requestBusy}
                    onRequest={submitRequest}
                    onCancel={cancelRequest}
                    heading={available > 0 ? 'Top up your credits' : 'Buy Frioo Credits'}
                />
            )}

            {!loading && summary && available === 0 && lots.length === 0 && history.length === 0 && !openRequest && (
                <section className="mc-empty">
                    <h2 className="mc-empty-title">How Frioo Credits work</h2>
                    <p className="mc-empty-text">
                        Credits are prepaid balance. You pay once at our store, we add the credits here,
                        and every order after that takes the amount straight from your balance.
                        Credits closest to expiry are always used first.
                    </p>
                    <div className="mc-empty-actions">
                        <Link to="/contact" className="mc-btn mc-btn-primary">Contact the store</Link>
                        <Link to="/shop" className="mc-btn mc-btn-ghost">Browse fruit</Link>
                    </div>
                </section>
            )}

            {summary && (available > 0 || lots.length > 0 || history.length > 0) && (
                <>
                    <section className="mc-overview" aria-label="Credit balance">
                        <div className="mc-balance">
                            <span className="mc-balance-label">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="13" rx="2.5" /><path d="M2 10h20" /><path d="M6 15h4" /></svg>
                                Available to spend
                            </span>
                            <strong className="mc-balance-value">₹{rupees(available)}</strong>
                            {soonestNotice && available > 0 && (
                                <span className={`mc-pill mc-pill-${soonestNotice.tone}`}>
                                    ₹{rupees(soonest.remaining_paise)} · {soonestNotice.label}
                                </span>
                            )}
                        </div>

                        <dl className="mc-facts">
                            <div><dt>Active plans</dt><dd>{lots.length}</dd></div>
                            <div><dt>Credits received</dt><dd>₹{rupees(summary.lifetime_issued_paise)}</dd></div>
                            <div><dt>Credits used</dt><dd>₹{rupees(summary.lifetime_spent_paise)}</dd></div>
                            <div><dt>Bonus earned</dt><dd>₹{rupees(totals.bonus)}</dd></div>
                            <div><dt>Account</dt><dd className={suspended ? 'mc-suspended' : undefined}>{suspended ? 'Suspended' : 'Active'}</dd></div>
                        </dl>
                    </section>

                    {suspended && (
                        <p className="mc-notice" role="status">
                            Your credit account is on hold, so credits cannot be used at checkout right now.
                            Your balance is safe and nothing has been removed. Please contact the store.
                        </p>
                    )}

                    {lots.length > 0 && (
                        <section className="mc-section" aria-label="Your credit lots">
                            <h2 className="mc-section-title">Your credits</h2>
                            <p className="mc-section-hint">Used in this order, soonest expiry first.</p>

                            <ul className="mc-lots">
                                {lots.map((lot, index) => {
                                    const notice = expiryNotice(lot.expires_at);
                                    const bonus = Math.max(0, Number(lot.issued_paise || 0) - Number(lot.paid_paise || 0));
                                    return (
                                        <li key={lot.id} className="mc-lot">
                                            <span className="mc-lot-order" aria-hidden="true">{index + 1}</span>
                                            <div className="mc-lot-main">
                                                <div className="mc-lot-top">
                                                    <h3 className="mc-lot-name">{originLabel(lot.origin, lot.plan_name)}</h3>
                                                    {notice && <span className={`mc-pill mc-pill-${notice.tone}`}>{notice.label}</span>}
                                                </div>
                                                <p className="mc-lot-amounts">
                                                    <strong>₹{rupees(lot.remaining_paise)}</strong> left of ₹{rupees(lot.issued_paise)}
                                                    {bonus > 0 && <span className="mc-lot-bonus"> · ₹{rupees(bonus)} bonus</span>}
                                                </p>
                                                <div className="mc-lot-bar" aria-hidden="true">
                                                    <span style={{ width: `${Math.max(2, (lot.remaining_paise / lot.issued_paise) * 100)}%` }} />
                                                </div>
                                                <p className="mc-lot-dates">
                                                    Added {formatDate(lot.issued_at)} · expires {formatDate(lot.expires_at)}
                                                </p>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        </section>
                    )}

                    {grouped.length > 0 && (
                        <section className="mc-section" aria-label="Credit history">
                            <h2 className="mc-section-title">History</h2>
                            {grouped.map(group => (
                                <div key={group.label} className="mc-month">
                                    <h3 className="mc-month-label">{group.label}</h3>
                                    <ul className="mc-entries">
                                        {group.entries.map(entry => {
                                            const copy = entryCopy(entry.entry_type);
                                            const positive = entry.amount_paise > 0;
                                            return (
                                                <li key={entry.id} className="mc-entry">
                                                    <span className={`mc-entry-icon${positive ? ' mc-entry-icon-pos' : ''}`} aria-hidden="true">
                                                        {positive
                                                            ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="19" x2="12" y2="5" /><polyline points="5 12 12 5 19 12" /></svg>
                                                            : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19" /><polyline points="19 12 12 19 5 12" /></svg>}
                                                    </span>
                                                    <div className="mc-entry-main">
                                                        <span className="mc-entry-label">{copy.label}</span>
                                                        <span className="mc-entry-hint">
                                                            {entry.reason || copy.hint}
                                                            {entry.order_id && (
                                                                <> · <Link to="/orders" className="mc-entry-link">Order #{entry.order_id}</Link></>
                                                            )}
                                                        </span>
                                                        <span className="mc-entry-meta">
                                                            Ref #{entry.id} · {formatDateTime(entry.created_at)}
                                                        </span>
                                                    </div>
                                                    <div className="mc-entry-side">
                                                        <span className={positive ? 'mc-amt-pos' : 'mc-amt-neg'}>
                                                            {signedRupees(entry.amount_paise)}
                                                        </span>
                                                        <span className="mc-entry-balance">₹{rupees(entry.balance_after_paise)}</span>
                                                    </div>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </div>
                            ))}
                        </section>
                    )}

                    <section className="mc-section mc-faq" aria-label="Credits FAQ">
                        <h2 className="mc-section-title">Common questions</h2>
                        <details><summary>How do Frioo Credits work?</summary>
                            <p>You buy a plan at our store and we add the credits here. Every order then takes the amount from your balance automatically, oldest expiring credits first.</p></details>
                        <details><summary>Where can I buy a plan?</summary>
                            <p>At the Frioo store in Visakhapatnam, or by calling us. Credits cannot be bought online.</p></details>
                        <details><summary>Do credits expire?</summary>
                            <p>Yes. Each plan carries its own validity and the date is shown against every credit above. We send you a reminder before anything expires.</p></details>
                        <details><summary>Can I transfer my credits to someone else?</summary>
                            <p>No. Credits stay with the account they were issued to.</p></details>
                        <details><summary>Can I withdraw credits as cash?</summary>
                            <p>No. Credits can only be spent on Frioo orders.</p></details>
                        <details><summary>What happens if my order is refunded?</summary>
                            <p>Whatever you paid in credits comes back as credits. If those credits had already expired, we return them as fresh credits valid for 7 days.</p></details>
                    </section>
                </>
            )}

            <style>{`
                .mc-page { max-width: 860px; margin: 0 auto; padding: calc(var(--navbar-height-mobile) + var(--fr-s5)) var(--fr-s5) var(--fr-s9); }
                @media (min-width: 901px) { .mc-page { padding-top: calc(var(--navbar-height-desktop) + var(--fr-s6)); } }
                .mc-head { margin-bottom: var(--fr-s5); }
                .mc-eyebrow { margin: 0; font-family: var(--fr-font-mono); font-size: 0.6875rem; font-weight: var(--fr-fw-medium); line-height: 1; letter-spacing: var(--fr-track-eyebrow); text-transform: uppercase; color: var(--fr-gold-deep); }
                .mc-title { margin: var(--fr-s3) 0 0; font-family: var(--fr-font-hero); font-style: italic; font-size: clamp(1.75rem, 3vw, 2.25rem); font-weight: 400; line-height: 1.12; letter-spacing: -0.01em; color: var(--fr-text); }
                .mc-signin { padding: var(--fr-s8) 0; text-align: center; font-size: var(--fr-fs-caption); color: var(--fr-text-2); }
                .mc-skeleton { height: 148px; border-radius: var(--fr-r-card); background: var(--fr-surface-2); }
                .mc-error { display: flex; flex-wrap: wrap; align-items: center; gap: var(--fr-s3); padding: var(--fr-s4); margin-bottom: var(--fr-s5); background: #FDF3F2; border: 1px solid #E8B4AE; border-radius: var(--fr-r-card); font-size: var(--fr-fs-caption); color: #7A2E25; }
                .mc-error button { background: none; border: none; font: inherit; font-weight: var(--fr-fw-bold); color: #7A2E25; text-decoration: underline; cursor: pointer; }

                .mc-overview { position: relative; overflow: hidden; padding: var(--fr-s6); margin-bottom: var(--fr-s5); border-radius: var(--fr-r-card); background-color: var(--fr-pear-dark); background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='mc'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23mc)' opacity='0.5'/%3E%3C/svg%3E"), radial-gradient(120% 90% at 18% 0%, rgba(230, 199, 102, 0.24) 0%, rgba(230, 199, 102, 0) 62%), linear-gradient(162deg, rgba(255, 255, 255, 0.08) 0%, rgba(0, 0, 0, 0.28) 100%); background-size: 180px 180px, 100% 100%, 100% 100%; background-blend-mode: overlay, normal, normal; box-shadow: inset 0 1px 0 rgba(243, 248, 230, 0.18); }
                .mc-balance { display: flex; flex-direction: column; gap: var(--fr-s2); padding-bottom: var(--fr-s5); border-bottom: 1px solid rgba(243, 248, 230, 0.2); }
                .mc-balance-label { display: inline-flex; align-items: center; gap: 7px; font-family: var(--fr-font-mono); font-size: 0.6875rem; font-weight: var(--fr-fw-medium); line-height: 1; letter-spacing: var(--fr-track-eyebrow); text-transform: uppercase; color: var(--fr-gold-4); }
                .mc-balance-value { font-family: var(--fr-font-numeric); font-size: clamp(2.5rem, 5.5vw, 3.25rem); font-weight: 500; line-height: 1.04; letter-spacing: -0.012em; color: var(--fr-pear-soft); font-variant-numeric: tabular-nums; font-feature-settings: 'tnum' 1, 'lnum' 1; }
                .mc-facts { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: var(--fr-s4); margin: var(--fr-s5) 0 0; }
                .mc-facts dt { font-family: var(--fr-font-mono); font-size: 0.625rem; font-weight: var(--fr-fw-medium); line-height: 1.2; letter-spacing: 0.1em; text-transform: uppercase; color: rgba(243, 248, 230, 0.6); }
                .mc-facts dd { margin: 5px 0 0; font-family: var(--fr-font-numeric); font-size: var(--fr-fs-lead); font-weight: 500; line-height: 1.15; letter-spacing: -0.004em; color: var(--fr-pear-soft); font-variant-numeric: tabular-nums; font-feature-settings: 'tnum' 1, 'lnum' 1; }
                .mc-suspended { color: #F0A79B; }

                .mc-pill { align-self: flex-start; margin-top: 2px; padding: 4px 10px; border-radius: var(--fr-r-pill); font-family: var(--fr-font-sans); font-size: var(--fr-fs-label); font-weight: var(--fr-fw-medium); line-height: 1.3; }
                .mc-pill-soon { background: #FDECEA; color: #A3352A; }
                .mc-pill-near { background: #FFF4DA; color: #7A5B14; }
                .mc-pill-calm { background: var(--fr-pear); color: var(--fr-pear-dark); }
                .mc-pill-past { background: rgba(243, 248, 230, 0.14); color: rgba(243, 248, 230, 0.7); }

                .mc-notice { padding: var(--fr-s4); margin-bottom: var(--fr-s5); background: #FFF8E6; border: 1px solid #E8D9A8; border-radius: var(--fr-r-card); font-size: var(--fr-fs-caption); line-height: 1.55; color: #6B5518; }

                .mc-section { margin-bottom: var(--fr-s6); }
                .mc-section-title { margin: 0 0 4px; font-family: var(--fr-font-mono); font-size: 0.6875rem; font-weight: var(--fr-fw-medium); line-height: 1; letter-spacing: var(--fr-track-eyebrow); text-transform: uppercase; color: var(--fr-gold-deep); }
                .mc-section-hint { margin: 0 0 var(--fr-s4); font-size: var(--fr-fs-label); color: var(--fr-text-3); }

                .mc-lots { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; border-top: 1px solid var(--fr-line); }
                .mc-lot { display: flex; gap: var(--fr-s4); padding: var(--fr-s4) 0; border-bottom: 1px solid var(--fr-line); }
                .mc-lot-order { flex-shrink: 0; width: 22px; height: 22px; display: inline-flex; align-items: center; justify-content: center; border-radius: 50%; border: 1px solid var(--fr-line-strong); background: none; font-family: var(--fr-font-numeric); font-size: 0.6875rem; font-weight: 500; color: var(--fr-text-3); }
                .mc-lot-main { flex: 1; min-width: 0; }
                .mc-lot-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--fr-s2); }
                .mc-lot-name { margin: 0; font-family: var(--fr-font-hero); font-style: italic; font-size: var(--fr-fs-lead); font-weight: 400; line-height: 1.2; color: var(--fr-text); }
                .mc-lot-amounts { margin: 5px 0 0; font-family: var(--fr-font-sans); font-size: var(--fr-fs-label); color: var(--fr-text-3); }
                .mc-lot-amounts strong { font-family: var(--fr-font-numeric); font-size: var(--fr-fs-caption); font-weight: 500; letter-spacing: -0.004em; color: var(--fr-text); font-variant-numeric: tabular-nums; }
                .mc-lot-bonus { color: var(--fr-gold-deep); font-weight: var(--fr-fw-medium); }
                .mc-lot-bar { height: 4px; margin: var(--fr-s3) 0; border-radius: 999px; background: var(--fr-line); overflow: hidden; }
                .mc-lot-bar span { display: block; height: 100%; border-radius: 999px; background: var(--fr-pear-dark); transition: width var(--fr-dur-slow, 400ms) var(--fr-ease-standard, ease); }
                .mc-lot-dates { margin: 0; font-family: var(--fr-font-sans); font-size: var(--fr-fs-label); color: var(--fr-text-3); }

                .mc-month { margin-bottom: var(--fr-s5); }
                .mc-month-label { margin: 0 0 var(--fr-s2); font-family: var(--fr-font-mono); font-size: 0.625rem; font-weight: var(--fr-fw-medium); letter-spacing: 0.1em; text-transform: uppercase; color: var(--fr-text-3); }
                .mc-entries { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--fr-line); }
                .mc-entry { display: flex; align-items: flex-start; gap: var(--fr-s3); padding: var(--fr-s4) 0; border-bottom: 1px solid var(--fr-line); }
                .mc-entry-icon { flex-shrink: 0; width: 26px; height: 26px; margin-top: 1px; display: inline-flex; align-items: center; justify-content: center; border-radius: 50%; background: var(--fr-surface-2); color: var(--fr-text-2); }
                .mc-entry-icon-pos { background: var(--fr-pear); color: var(--fr-pear-dark); }
                .mc-entry-main { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
                .mc-entry-label { font-family: var(--fr-font-sans); font-size: var(--fr-fs-caption); font-weight: var(--fr-fw-medium); line-height: 1.4; color: var(--fr-text); }
                .mc-entry-hint { font-family: var(--fr-font-sans); font-size: var(--fr-fs-label); line-height: 1.45; color: var(--fr-text-2); }
                .mc-entry-link { color: var(--fr-text); text-decoration: underline; text-underline-offset: 3px; }
                .mc-entry-meta { font-family: var(--fr-font-mono); font-size: 0.625rem; letter-spacing: 0.04em; color: var(--fr-text-3); }
                .mc-entry-side { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; flex-shrink: 0; }
                .mc-amt-pos { font-family: var(--fr-font-numeric); font-size: var(--fr-fs-caption); font-weight: 500; letter-spacing: -0.004em; color: #2C6B3F; font-variant-numeric: tabular-nums; }
                .mc-amt-neg { font-family: var(--fr-font-numeric); font-size: var(--fr-fs-caption); font-weight: 500; letter-spacing: -0.004em; color: var(--fr-text); font-variant-numeric: tabular-nums; }
                .mc-entry-balance { font-family: var(--fr-font-numeric); font-size: 0.6875rem; font-weight: 500; color: var(--fr-text-3); font-variant-numeric: tabular-nums; }

                .mc-faq details { border-bottom: 1px solid var(--fr-line); }
                .mc-faq details:first-of-type { border-top: 1px solid var(--fr-line); }
                .mc-faq summary { display: flex; align-items: center; justify-content: space-between; gap: var(--fr-s4); padding: var(--fr-s4) 0; font-family: var(--fr-font-sans); font-size: var(--fr-fs-caption); font-weight: var(--fr-fw-medium); line-height: 1.4; color: var(--fr-text); cursor: pointer; list-style: none; }
                .mc-faq summary::-webkit-details-marker { display: none; }
                .mc-faq summary::after { content: ''; flex-shrink: 0; width: 8px; height: 8px; border-right: 1.5px solid var(--fr-text-3); border-bottom: 1.5px solid var(--fr-text-3); transform: rotate(45deg) translate(-2px, -2px); transition: transform var(--fr-dur-quick, 160ms) var(--fr-ease-standard, ease); }
                .mc-faq details[open] summary::after { transform: rotate(-135deg) translate(-2px, -2px); }
                .mc-faq p { margin: 0 0 var(--fr-s4); font-family: var(--fr-font-sans); font-size: var(--fr-fs-label); line-height: 1.65; color: var(--fr-text-2); max-width: 62ch; }
                .mc-faq summary:focus-visible { outline: 2px solid var(--fr-brand); outline-offset: 2px; }

                .mc-empty { padding: var(--fr-s7) var(--fr-s6); background: var(--fr-surface); border: 1px solid var(--fr-line); border-radius: var(--fr-r-card); text-align: center; }
                .mc-empty-title { margin: 0 0 var(--fr-s3); font-family: var(--fr-font-hero); font-style: italic; font-size: var(--fr-fs-title); font-weight: 400; line-height: 1.2; color: var(--fr-text); }
                .mc-empty-text { max-width: 52ch; margin: 0 auto var(--fr-s6); font-family: var(--fr-font-sans); font-size: var(--fr-fs-caption); line-height: 1.65; color: var(--fr-text-2); }
                .mc-plans { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: var(--fr-s4); margin-bottom: var(--fr-s6); text-align: left; }
                .mc-plan { padding: var(--fr-s5); background: var(--fr-surface); border: 1px solid var(--fr-line); border-radius: var(--fr-r-card); }
                .mc-plan-name { margin: 0 0 var(--fr-s2); font-family: var(--fr-font-hero); font-style: italic; font-size: var(--fr-fs-lead); font-weight: 400; color: var(--fr-text); }
                .mc-plan-value { margin: 0; font-family: var(--fr-font-sans); font-size: var(--fr-fs-label); color: var(--fr-text-2); }
                .mc-plan-value strong { font-family: var(--fr-font-numeric); font-weight: 500; letter-spacing: -0.004em; color: var(--fr-text); }
                .mc-plan-meta { margin: 4px 0 0; font-family: var(--fr-font-sans); font-size: var(--fr-fs-label); color: var(--fr-text-3); }
                .mc-empty-how { max-width: 52ch; margin: 0 auto var(--fr-s6); }
                .mc-how-title { margin: 0 0 var(--fr-s2); font-family: var(--fr-font-sans); font-size: var(--fr-fs-caption); font-weight: var(--fr-fw-medium); color: var(--fr-text); }
                .mc-empty-how p { margin: 0 0 var(--fr-s2); font-family: var(--fr-font-sans); font-size: var(--fr-fs-label); line-height: 1.65; color: var(--fr-text-2); }
                .mc-how-note { color: var(--fr-text-3); }
                .mc-empty-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--fr-s3); }
                .mc-btn { display: inline-flex; align-items: center; min-height: 46px; padding: 0 var(--fr-s6); border-radius: var(--fr-r-control); font-family: var(--fr-font-sans); font-size: var(--fr-fs-control); font-weight: var(--fr-fw-medium); text-decoration: none; }
                .mc-btn-primary { background-image: linear-gradient(150deg, var(--fr-rosegold-soft) 0%, var(--fr-rosegold) 52%, var(--fr-rosegold-deep) 100%); color: var(--fr-ink); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.85), 0 10px 22px -14px rgba(122, 70, 54, 0.7); }
                .mc-btn-ghost { background: var(--fr-surface); color: var(--fr-text); border: 1px solid var(--fr-line-strong); }

                @media (max-width: 720px) {
                    .mc-facts { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--fr-s4) var(--fr-s5); }
                    .mc-entry { flex-wrap: wrap; }
                    .mc-entry-side { flex-direction: row; align-items: baseline; gap: var(--fr-s3); width: 100%; padding-left: calc(26px + var(--fr-s3)); justify-content: flex-start; }
                }
                @media (prefers-reduced-motion: reduce) {
                    .mc-lot-bar span,
                    .mc-faq summary::after { transition: none; }
                }
            `}</style>
        </main>
    );
}
