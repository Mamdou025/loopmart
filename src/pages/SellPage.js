import React, { useState } from 'react';
import PageHeader from '../components/PageHeader';
import ProductCard from '../components/ProductCard';
import { createProduct } from '../api';

const EMPTY = { titre: '', montant: '', stock: '1', category: '', src: '', description: '', auteur: '', profil: '' };

export default function SellPage({ categories, onProductAdded }) {
  const [form, setForm] = useState(EMPTY);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setSending(true);
    setError(null);
    try {
      const result = await createProduct(form);
      if (result.ok) {
        setForm(EMPTY);
        onProductAdded(result.product);
      } else {
        setError(result.message);
      }
    } catch {
      setError('Could not reach the shop server. Is it running?');
    } finally {
      setSending(false);
    }
  }

  // A live preview of how the product will look in the shop.
  const preview = {
    id: 'preview',
    titre: form.titre || 'Product name',
    montant: Number(form.montant) || 0,
    src: form.src,
    auteur: form.auteur || 'Your shop',
    profil: form.profil,
    category: form.category.trim().toLowerCase(),
    stock: form.stock === '' ? undefined : Number(form.stock),
  };

  return (
    <>
      <PageHeader title="Sell a product" subtitle="Add it to the shop with how many you have in stock." crumbs={[{ label: 'Shop', to: '/' }, { label: 'Sell' }]} />
      <section className="container lm-section">
        <div className="row g-4">
          <div className="col-lg-7">
            <form className="lm-panel" onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label" htmlFor="f-title">Product name</label>
                  <input id="f-title" required maxLength="60" className="form-control lm-input" value={form.titre} onChange={set('titre')} />
                </div>
                <div className="col-sm-6">
                  <label className="form-label" htmlFor="f-price">Price ($)</label>
                  <input id="f-price" required type="number" min="0" step="0.01" className="form-control lm-input" value={form.montant} onChange={set('montant')} />
                </div>
                <div className="col-sm-6">
                  <label className="form-label" htmlFor="f-stock">In stock</label>
                  <input id="f-stock" required type="number" min="0" step="1" className="form-control lm-input" value={form.stock} onChange={set('stock')} />
                </div>
                <div className="col-sm-6">
                  <label className="form-label" htmlFor="f-cat">Category</label>
                  <input id="f-cat" required list="f-cat-list" className="form-control lm-input" value={form.category} onChange={set('category')} />
                  <datalist id="f-cat-list">
                    {categories.map((c) => <option key={c} value={c} />)}
                  </datalist>
                </div>
                <div className="col-sm-6">
                  <label className="form-label" htmlFor="f-seller">Shop name</label>
                  <input id="f-seller" required className="form-control lm-input" value={form.auteur} onChange={set('auteur')} />
                </div>
                <div className="col-12">
                  <label className="form-label" htmlFor="f-img">Image link</label>
                  <input id="f-img" required type="url" placeholder="https://…" className="form-control lm-input" value={form.src} onChange={set('src')} />
                </div>
                <div className="col-12">
                  <label className="form-label" htmlFor="f-avatar">Shop picture link <span className="lm-muted">(optional)</span></label>
                  <input id="f-avatar" type="url" placeholder="https://…" className="form-control lm-input" value={form.profil} onChange={set('profil')} />
                </div>
                <div className="col-12">
                  <label className="form-label" htmlFor="f-desc">Description</label>
                  <textarea id="f-desc" rows="3" className="form-control lm-input" value={form.description} onChange={set('description')} />
                </div>
              </div>
              {error && (
                <div className="lm-alert" role="alert">
                  <i className="bi bi-exclamation-circle" /> {error}
                </div>
              )}
              <button type="submit" className="btn lm-btn lm-btn-primary mt-4" disabled={sending}>
                {sending ? 'Saving…' : 'Add to the shop'}
              </button>
            </form>
          </div>
          <div className="col-lg-5">
            <div className="lm-preview">
              <span className="lm-muted">Preview</span>
              <ProductCard product={preview} onOpen={() => {}} onAdd={() => {}} onToggleSave={() => {}} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
