import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Toast from './components/Toast';
import HomePage from './pages/HomePage';
import CategoryPage from './pages/CategoryPage';
import SavedPage from './pages/SavedPage';
import CartPage from './pages/CartPage';
import SellPage from './pages/SellPage';
import { fetchProducts } from './api';
import { images } from './data/images';

// Scroll back to the top when the page changes.
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]); // [{ ...product, qty }]
  const [saved, setSaved] = useState([]); // [product]
  const [query, setQuery] = useState('');
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const notify = useCallback((message, kind = 'ok') => {
    clearTimeout(toastTimer.current);
    setToast({ message, kind, id: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), 2500);
  }, []);

  // Products and their stock come from the Loopmart server (server/ folder).
  // If it is not running, the old sample data is shown instead (without stock).
  const loadProducts = useCallback(async () => {
    try {
      setProducts(await fetchProducts());
    } catch (error) {
      console.log('Loopmart server not reachable, showing sample data:', error.message);
      setProducts(images.map((p, idx) => ({ ...p, id: p.id || idx + 1 })));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Keep the cart in step with fresh stock numbers (e.g. after an order).
  useEffect(() => {
    setCart((c) =>
      c.map((item) => {
        const fresh = products.find((p) => p.id === item.id);
        return fresh ? { ...item, stock: fresh.stock } : item;
      })
    );
  }, [products]);

  const categories = useMemo(
    () => Array.from(new Set(products.map((p) => p.category).filter(Boolean))).sort(),
    [products]
  );

  // Everything a product card needs, in one object.
  const shop = useMemo(
    () => ({
      qtyInCart: (id) => (cart.find((i) => i.id === id) || {}).qty || 0,
      isSaved: (id) => saved.some((p) => p.id === id),
      addToCart: (product) => {
        const inCart = (cart.find((i) => i.id === product.id) || {}).qty || 0;
        if (product.stock !== undefined && inCart >= product.stock) {
          notify(product.stock === 0 ? `"${product.titre}" is sold out` : `Only ${product.stock} left of "${product.titre}"`, 'error');
          return;
        }
        setCart((c) =>
          inCart ? c.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i)) : [...c, { ...product, qty: 1 }]
        );
        notify(`Added "${product.titre}" to your cart`);
      },
      toggleSaved: (product) => {
        const isSaved = saved.some((p) => p.id === product.id);
        setSaved((s) => (isSaved ? s.filter((p) => p.id !== product.id) : [...s, product]));
        notify(isSaved ? 'Removed from saved' : `Saved "${product.titre}"`);
      },
    }),
    [cart, saved, notify]
  );

  const setQty = (id, qty) =>
    setCart((c) =>
      c.map((i) => (i.id === id ? { ...i, qty: Math.max(1, i.stock !== undefined ? Math.min(qty, i.stock) : qty) } : i))
    );
  const removeFromCart = (id) => setCart((c) => c.filter((i) => i.id !== id));

  const onOrderPlaced = () => {
    setCart([]);
    loadProducts(); // refresh the stock numbers
  };

  const onProductAdded = (product) => {
    notify(`"${product.titre}" is now in the shop`);
    loadProducts();
  };

  const cartCount = cart.reduce((n, i) => n + i.qty, 0);
  const savedFresh = saved.map((s) => products.find((p) => p.id === s.id) || s);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="lm-app">
        <Navbar cartCount={cartCount} savedCount={saved.length} categories={categories} />
        <main className="lm-main">
          <Routes>
            <Route
              path="/"
              element={<HomePage products={products} categories={categories} query={query} onSearch={setQuery} loading={loading} shop={shop} />}
            />
            <Route path="/category/:name" element={<CategoryPage products={products} shop={shop} />} />
            <Route path="/saved" element={<SavedPage saved={savedFresh} shop={shop} />} />
            <Route path="/cart" element={<CartPage cart={cart} setQty={setQty} removeFromCart={removeFromCart} onOrderPlaced={onOrderPlaced} />} />
            <Route path="/sell" element={<SellPage categories={categories} onProductAdded={onProductAdded} />} />
            {/* Old addresses still work */}
            <Route path="/panier" element={<Navigate to="/cart" replace />} />
            <Route path="/Collection" element={<Navigate to="/saved" replace />} />
            <Route path="/Ajouter" element={<Navigate to="/sell" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
        <Toast toast={toast} />
      </div>
    </BrowserRouter>
  );
}
