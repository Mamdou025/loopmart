import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import logo from '../assets/logo.png';
import { capitalize } from '../format';

// Top bar: logo, menu, categories dropdown, saved and cart counters.
// Everything is driven by React state (no jQuery), so menus open and close reliably.
export default function Navbar({ cartCount, savedCount, categories }) {
  const [menuOpen, setMenuOpen] = useState(false); // mobile menu
  const [catOpen, setCatOpen] = useState(false); // categories dropdown
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();

  // Close menus whenever the page changes.
  useEffect(() => {
    setMenuOpen(false);
    setCatOpen(false);
  }, [location.pathname]);

  // Close the dropdown on a click outside it or on Escape.
  useEffect(() => {
    const onClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setCatOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && (setCatOpen(false), setMenuOpen(false));
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  // Add a shadow once the page is scrolled.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const inCategory = location.pathname.startsWith('/category/');

  return (
    <header className={`lm-nav ${scrolled ? 'is-scrolled' : ''}`}>
      <nav className="container lm-nav-inner" aria-label="Main">
        <Link to="/" className="lm-brand">
          <img src={logo} alt="" width="36" height="36" />
          <span>Loopmart</span>
        </Link>

        <Link to="/cart" className="lm-cart-mobile d-lg-none" aria-label={`Cart, ${cartCount} items`}>
          <i className="bi bi-bag" />
          {cartCount > 0 && <span className="lm-count">{cartCount}</span>}
        </Link>
        <button
          className="lm-burger d-lg-none"
          aria-label="Menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
        >
          <i className={`bi ${menuOpen ? 'bi-x-lg' : 'bi-list'}`} />
        </button>

        <div className={`lm-menu ${menuOpen ? 'is-open' : ''}`}>
          <NavLink end to="/" className="lm-link">
            <i className="bi bi-shop" /> Shop
          </NavLink>

          <div className="lm-dropdown" ref={dropdownRef}>
            <button
              type="button"
              className={`lm-link ${inCategory ? 'active' : ''}`}
              aria-expanded={catOpen}
              aria-haspopup="true"
              onClick={() => setCatOpen((o) => !o)}
            >
              <i className="bi bi-grid" /> Categories <i className={`bi bi-chevron-down lm-chevron ${catOpen ? 'is-open' : ''}`} />
            </button>
            {catOpen && (
              <div className="lm-dropdown-menu" role="menu">
                {categories.length === 0 && <span className="lm-dropdown-empty">No categories yet</span>}
                {categories.map((cat) => (
                  <NavLink key={cat} to={`/category/${encodeURIComponent(cat)}`} className="lm-dropdown-item" role="menuitem">
                    {capitalize(cat)}
                  </NavLink>
                ))}
              </div>
            )}
          </div>

          <NavLink to="/saved" className="lm-link">
            <i className="bi bi-bookmark" /> Saved
            {savedCount > 0 && <span className="lm-count lm-count-soft">{savedCount}</span>}
          </NavLink>
          <NavLink to="/sell" className="lm-link">
            <i className="bi bi-plus-square" /> Sell
          </NavLink>
          <NavLink to="/cart" className="lm-link lm-link-cart d-none d-lg-inline-flex">
            <i className="bi bi-bag" /> Cart
            <span className={`lm-count ${cartCount === 0 ? 'lm-count-soft' : ''}`}>{cartCount}</span>
          </NavLink>
        </div>
      </nav>
    </header>
  );
}
