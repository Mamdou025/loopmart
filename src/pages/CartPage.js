import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';
import StockBadge from '../components/StockBadge';
import { placeOrder } from '../api';
import { formatPrice, openWhatsApp } from '../format';

export default function CartPage({ cart, setQty, removeFromCart, onOrderPlaced }) {
  const [customerName, setCustomerName] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [placed, setPlaced] = useState(null); // the order the server saved

  const count = cart.reduce((n, item) => n + item.qty, 0);
  const total = cart.reduce((sum, item) => sum + item.montant * item.qty, 0);

  // The server checks stock and saves the order in one go; if something sold out
  // in the meantime, it says so and nothing is taken.
  async function handlePlaceOrder(e) {
    e.preventDefault();
    const name = customerName.trim();
    if (!name) return setError('Please enter your name');
    setSending(true);
    setError(null);
    try {
      const result = await placeOrder(name, cart);
      if (result.ok) {
        setPlaced({ ...result.order, customerName: name });
        setCustomerName('');
        onOrderPlaced();
      } else {
        setError(result.message);
      }
    } catch {
      setError('Could not reach the shop. Please try again in a moment.');
    } finally {
      setSending(false);
    }
  }

  function sendToWhatsApp() {
    const lines = cart.map((i) => `- ${i.titre} x${i.qty} (${formatPrice(i.montant)})`);
    openWhatsApp(`Hi! I'd like to order:\n${lines.join('\n')}\nTotal: ${formatPrice(total)}`);
  }

  const header = <PageHeader title="Your cart" crumbs={[{ label: 'Shop', to: '/' }, { label: 'Cart' }]} />;

  if (placed) {
    return (
      <>
        {header}
        <section className="container lm-section">
          <div className="lm-success">
            <i className="bi bi-check-circle-fill" />
            <h2>Order #{placed.id} placed</h2>
            <p>
              Thank you, {placed.customerName}! Total: <strong>{formatPrice(placed.total_cents / 100)}</strong>
            </p>
            <Link to="/" className="btn lm-btn lm-btn-primary" onClick={() => setPlaced(null)}>
              Keep shopping
            </Link>
          </div>
        </section>
      </>
    );
  }

  if (cart.length === 0) {
    return (
      <>
        {header}
        <section className="container lm-section">
          <EmptyState icon="bi-bag" title="Your cart is empty" text="Add a few things you like." action={{ to: '/', label: 'Browse products' }} />
        </section>
      </>
    );
  }

  return (
    <>
      {header}
      <section className="container lm-section">
        <div className="row g-4">
          <div className="col-lg-8">
            <ul className="lm-cart-list">
              {cart.map((item) => {
                const atMax = item.stock !== undefined && item.qty >= item.stock;
                return (
                  <li key={item.id} className="lm-cart-item">
                    <img src={item.src} alt="" />
                    <div className="lm-cart-info">
                      <h3>{item.titre}</h3>
                      <span className="lm-muted">{item.auteur}</span>
                      <StockBadge stock={item.stock} />
                    </div>
                    <div className="lm-qty" aria-label={`Quantity of ${item.titre}`}>
                      <button type="button" onClick={() => setQty(item.id, item.qty - 1)} disabled={item.qty <= 1} aria-label="One less">
                        <i className="bi bi-dash" />
                      </button>
                      <span>{item.qty}</span>
                      <button type="button" onClick={() => setQty(item.id, item.qty + 1)} disabled={atMax} aria-label="One more">
                        <i className="bi bi-plus" />
                      </button>
                    </div>
                    <div className="lm-cart-price">
                      <strong>{formatPrice(item.montant * item.qty)}</strong>
                      {item.qty > 1 && <span className="lm-muted">{formatPrice(item.montant)} each</span>}
                    </div>
                    <button type="button" className="lm-remove" onClick={() => removeFromCart(item.id)} aria-label={`Remove ${item.titre}`}>
                      <i className="bi bi-trash3" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="col-lg-4">
            <form className="lm-summary" onSubmit={handlePlaceOrder}>
              <h2>Summary</h2>
              <div className="lm-summary-row">
                <span>
                  {count} {count === 1 ? 'item' : 'items'}
                </span>
                <span>{formatPrice(total)}</span>
              </div>
              <div className="lm-summary-row lm-summary-total">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
              <label htmlFor="customer-name" className="form-label mt-3">
                Your name
              </label>
              <input
                id="customer-name"
                className="form-control lm-input"
                placeholder="e.g. Awa"
                autoComplete="name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
              {error && (
                <div className="lm-alert" role="alert">
                  <i className="bi bi-exclamation-circle" /> {error}
                </div>
              )}
              <button type="submit" className="btn lm-btn lm-btn-primary w-100 mt-3" disabled={sending}>
                {sending ? 'Placing order…' : 'Place order'}
              </button>
              <button type="button" className="btn lm-btn lm-btn-ghost w-100 mt-2" onClick={sendToWhatsApp}>
                <i className="bi bi-whatsapp" /> Order via WhatsApp
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
