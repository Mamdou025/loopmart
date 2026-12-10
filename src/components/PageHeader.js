import React from 'react';
import { Link } from 'react-router-dom';

// The title block at the top of each page, with optional breadcrumbs.
// crumbs: [{ label: 'Shop', to: '/' }, { label: 'Garden' }]
export default function PageHeader({ title, subtitle, crumbs }) {
  return (
    <section className="lm-page-header">
      <div className="container">
        {crumbs && (
          <nav aria-label="breadcrumb">
            <ol className="lm-crumbs">
              {crumbs.map((c, i) => (
                <li key={i}>{c.to ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}</li>
              ))}
            </ol>
          </nav>
        )}
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
    </section>
  );
}
