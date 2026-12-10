import React from 'react';
import { Link } from 'react-router-dom';
import ProductGrid from '../components/ProductGrid';
import EmptyState from '../components/EmptyState';
import { capitalize } from '../format';

export default function HomePage({ products, categories, query, onSearch, loading, shop }) {
  const q = query.trim().toLowerCase();
  const shown = products
    .filter((p) => !q || [p.titre, p.description, p.category, p.auteur].some((v) => (v || '').toLowerCase().includes(q)))
    .slice()
    .reverse(); // newest first

  return (
    <>
      <section className="lm-hero">
        <div className="container">
          <h1>Order from small sellers, in a few taps.</h1>
          <p>Every order is saved and every item counted, so the last one is never sold twice.</p>
          <form className="lm-search" role="search" onSubmit={(e) => e.preventDefault()}>
            <i className="bi bi-search" />
            <input
              type="search"
              placeholder="Search products, sellers, categories…"
              aria-label="Search products"
              value={query}
              onChange={(e) => onSearch(e.target.value)}
            />
            {query && (
              <button type="button" className="lm-search-clear" onClick={() => onSearch('')} aria-label="Clear search">
                <i className="bi bi-x-circle-fill" />
              </button>
            )}
          </form>
          {categories.length > 0 && (
            <div className="lm-chips">
              {categories.map((c) => (
                <Link key={c} to={`/category/${encodeURIComponent(c)}`} className="lm-chip">
                  {capitalize(c)}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="container lm-section">
        <div className="lm-section-head">
          <h2>{q ? `Results for “${query.trim()}”` : 'All products'}</h2>
          {!loading && <span className="lm-muted">{shown.length} {shown.length === 1 ? 'item' : 'items'}</span>}
        </div>
        {loading ? (
          <div className="lm-grid">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="lm-card lm-skeleton" />
            ))}
          </div>
        ) : (
          <ProductGrid
            products={shown}
            shop={shop}
            empty={
              <EmptyState
                icon="bi-search"
                title="No products match your search"
                text="Try another word, or browse a category."
              />
            }
          />
        )}
      </section>
    </>
  );
}
