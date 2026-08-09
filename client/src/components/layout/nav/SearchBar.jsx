import React from 'react';
import SearchResults from './SearchResults';

export default function SearchBar({ value, onChange, onSubmit, onFocus, onBlur, showResults, isSearching, results, onResultClick }) {
  return (
    <div className="fr-search">
      <form className="fr-search-form" onSubmit={onSubmit} role="search">
        <svg className="fr-search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
        <input
          type="text"
          className="fr-search-input"
          placeholder="Search for mango, guava&hellip;"
          aria-label="Search products"
          value={value}
          onChange={onChange}
          onFocus={onFocus}
          onBlur={onBlur}
        />
      </form>
      {showResults && <SearchResults isSearching={isSearching} results={results} onResultClick={onResultClick} />}
      <style>{`
        .fr-search { position: relative; width: 100%; max-width: 320px; }
        .fr-search-form { position: relative; display: flex; align-items: center; gap: var(--fr-s2); height: 46px; padding: 0 var(--fr-s5); border-radius: var(--fr-r-pill); background: linear-gradient(180deg, rgba(255, 255, 255, 0.58) 0%, rgba(255, 255, 255, 0.26) 100%); backdrop-filter: blur(20px) saturate(180%); -webkit-backdrop-filter: blur(20px) saturate(180%); border: 1px solid rgba(255, 255, 255, 0.62); box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.95), inset 3px 4px 9px rgba(255, 255, 255, 0.45), inset -3px -5px 11px rgba(27, 77, 62, 0.11), 0 8px 18px -10px rgba(18, 32, 26, 0.30), 0 2px 5px -2px rgba(18, 32, 26, 0.12); transition: border-color var(--fr-dur-base) var(--fr-ease-standard), box-shadow var(--fr-dur-base) var(--fr-ease-standard), background var(--fr-dur-base) var(--fr-ease-standard); }
        .fr-search-form::before { content: ''; position: absolute; inset: 1px 1px auto 1px; height: 46%; border-radius: var(--fr-r-pill) var(--fr-r-pill) 40% 40% / var(--fr-r-pill) var(--fr-r-pill) 100% 100%; background: linear-gradient(180deg, rgba(255, 255, 255, 0.62) 0%, rgba(255, 255, 255, 0) 100%); pointer-events: none; }
        .fr-search-form:focus-within { background: linear-gradient(180deg, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.44) 100%); border-color: rgba(255, 255, 255, 0.9); box-shadow: inset 0 1px 1px rgba(255, 255, 255, 1), inset 3px 4px 9px rgba(255, 255, 255, 0.55), inset -3px -5px 11px rgba(27, 77, 62, 0.08), 0 0 0 3px color-mix(in srgb, var(--fr-brand) 18%, transparent), 0 10px 24px -10px rgba(18, 32, 26, 0.34); }
        .fr-search-icon { position: relative; color: var(--fr-text-2); flex-shrink: 0; }
        .fr-search-input { position: relative; flex: 1; min-width: 0; border: none; background: none; outline: none; font-family: var(--fr-font-sans); font-size: var(--fr-fs-control); font-weight: var(--fr-fw-regular); line-height: var(--fr-lh-control); color: var(--fr-text); }
        .fr-search-input::placeholder { color: var(--fr-text-3); }
        @media (prefers-reduced-motion: reduce) { .fr-search-form { transition: none; } }
      `}</style>
    </div>
  );
}
