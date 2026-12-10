import React, { useState } from 'react';
import ProductCard from './ProductCard';
import ProductModal from './ProductModal';

// A responsive grid of product cards. Clicking a card opens its details.
// `shop` holds the shared actions and state: addToCart, toggleSaved, isSaved, qtyInCart.
export default function ProductGrid({ products, shop, empty }) {
  const [openId, setOpenId] = useState(null);
  const open = products.find((p) => p.id === openId);

  if (products.length === 0) return empty || null;

  return (
    <>
      <div className="lm-grid">
        {products.map((p) => (
          <ProductCard
            key={p.id}
            product={p}
            saved={shop.isSaved(p.id)}
            inCart={shop.qtyInCart(p.id)}
            onOpen={() => setOpenId(p.id)}
            onAdd={() => shop.addToCart(p)}
            onToggleSave={() => shop.toggleSaved(p)}
          />
        ))}
      </div>
      {open && (
        <ProductModal
          product={open}
          saved={shop.isSaved(open.id)}
          inCart={shop.qtyInCart(open.id)}
          onClose={() => setOpenId(null)}
          onAdd={() => shop.addToCart(open)}
          onToggleSave={() => shop.toggleSaved(open)}
        />
      )}
    </>
  );
}
