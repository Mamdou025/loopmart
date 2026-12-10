import React from 'react';

// A small message at the bottom of the screen ("Added to cart").
export default function Toast({ toast }) {
  return (
    <div className="lm-toast-wrap" aria-live="polite">
      {toast && (
        <div key={toast.id} className={`lm-toast ${toast.kind === 'error' ? 'is-error' : ''}`}>
          <i className={`bi ${toast.kind === 'error' ? 'bi-exclamation-circle' : 'bi-check-circle'}`} /> {toast.message}
        </div>
      )}
    </div>
  );
}
