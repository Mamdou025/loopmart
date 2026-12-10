import React, { useEffect, useRef } from 'react';
import StockBadge from './StockBadge';
import { capitalize, formatPrice, openWhatsApp } from '../format';

// Product details in a dialog. Closes with Escape, the X button or a click outside.
export default function ProductModal({ product, saved, inCart = 0, onClose, onAdd, onToggleSave }) {
  const closeRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.classList.add('lm-no-scroll');
    closeRef.current && closeRef.current.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('lm-no-scroll');
    };
  }, [onClose]);

  const { titre, src, montant, auteur, profil, description, category, stock } = product;
  const soldOut = stock === 0;
  const maxed = stock !== undefined && inCart >= stock && !soldOut;

  return (
    <div className="lm-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="lm-modal" role="dialog" aria-modal="true" aria-labelledby="lm-modal-title">
        <button ref={closeRef} type="button" className="lm-modal-close" onClick={onClose} aria-label="Close">
          <i className="bi bi-x-lg" />
        </button>
        <div className="lm-modal-media">
          <img src={src} alt={titre} />
        </div>
        <div className="lm-modal-body">
          {category && <span className="lm-chip lm-chip-static">{capitalize(category)}</span>}
          <h2 id="lm-modal-title">{titre}</h2>
          <div className="lm-modal-price">
            <span className="lm-price lm-price-lg">{formatPrice(montant)}</span>
            <StockBadge stock={stock} />
          </div>
          <div className="lm-seller lm-seller-lg">
            {profil && <img src={profil} alt="" />}
            <span>
              Sold by <strong>{auteur}</strong>
            </span>
          </div>
          {description && <p className="lm-modal-desc">{description}</p>}

          <div className="lm-modal-actions">
            <button type="button" className="btn lm-btn lm-btn-primary" disabled={soldOut || maxed} onClick={onAdd}>
              <i className="bi bi-bag-plus" /> {soldOut ? 'Sold out' : maxed ? 'All in your cart' : 'Add to cart'}
            </button>
            <button type="button" className={`btn lm-btn lm-btn-ghost ${saved ? 'is-active' : ''}`} onClick={onToggleSave}>
              <i className={`bi ${saved ? 'bi-bookmark-fill' : 'bi-bookmark'}`} /> {saved ? 'Saved' : 'Save'}
            </button>
            <button
              type="button"
              className="btn lm-btn lm-btn-ghost"
              onClick={() => openWhatsApp(`Hi! Is "${titre}" (${formatPrice(montant)}) still available? ${src}`)}
            >
              <i className="bi bi-whatsapp" /> Ask the seller
            </button>
          </div>
          {inCart > 0 && <p className="lm-muted mt-3 mb-0">{inCart} in your cart</p>}
        </div>
      </div>
    </div>
  );
}
