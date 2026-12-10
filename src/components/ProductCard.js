import React from 'react';
import StockBadge from './StockBadge';
import { capitalize, formatPrice } from '../format';

export default function ProductCard({ product, saved, inCart = 0, onOpen, onAdd, onToggleSave }) {
  const { titre, src, montant, auteur, profil, category, stock } = product;
  const soldOut = stock === 0;
  const maxed = stock !== undefined && inCart >= stock && !soldOut;

  return (
    <article className="lm-card">
      <button type="button" className="lm-card-media" onClick={onOpen} aria-label={`View ${titre}`}>
        {src ? <img src={src} alt={titre} loading="lazy" /> : <span className="lm-noimg"><i className="bi bi-image" /></span>}
        <StockBadge stock={stock} className="lm-card-stock" />
      </button>
      <button
        type="button"
        className={`lm-save ${saved ? 'is-saved' : ''}`}
        onClick={onToggleSave}
        aria-label={saved ? 'Remove from saved' : 'Save'}
        aria-pressed={saved}
      >
        <i className={`bi ${saved ? 'bi-bookmark-fill' : 'bi-bookmark'}`} />
      </button>

      <div className="lm-card-body">
        <div className="lm-card-row">
          <h3 className="lm-card-title">
            <button type="button" onClick={onOpen}>{titre}</button>
          </h3>
          <span className="lm-price">{formatPrice(montant)}</span>
        </div>
        <div className="lm-seller">
          {profil && <img src={profil} alt="" loading="lazy" />}
          <span>{auteur}</span>
          {category && <span className="lm-dot">{capitalize(category)}</span>}
        </div>
        <button type="button" className="btn lm-btn lm-btn-primary w-100" disabled={soldOut || maxed} onClick={onAdd}>
          {soldOut ? (
            'Sold out'
          ) : maxed ? (
            <>All {stock} in your cart</>
          ) : (
            <>
              <i className="bi bi-bag-plus" /> Add to cart{inCart > 0 && <span className="lm-incart">{inCart} in cart</span>}
            </>
          )}
        </button>
      </div>
    </article>
  );
}
