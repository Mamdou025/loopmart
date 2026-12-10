import React from 'react';
import logo from '../assets/logo.png';

export default function Footer() {
  return (
    <footer className="lm-footer">
      <div className="container">
        <img src={logo} alt="" width="22" height="22" /> Loopmart · the shop that never loses an order
      </div>
    </footer>
  );
}
