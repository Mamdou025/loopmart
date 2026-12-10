import React from 'react';

// "Only 2 left", "Sold out"... Shows nothing when stock is unknown (sample data).
export default function StockBadge({ stock, className = '' }) {
  if (stock === undefined || stock === null) return null;
  if (stock === 0) return <span className={`lm-stock is-out ${className}`}>Sold out</span>;
  if (stock <= 3) return <span className={`lm-stock is-low ${className}`}>Only {stock} left</span>;
  return <span className={`lm-stock ${className}`}>{stock} in stock</span>;
}
