import React from 'react';
import PageHeader from '../components/PageHeader';
import ProductGrid from '../components/ProductGrid';
import EmptyState from '../components/EmptyState';

export default function SavedPage({ saved, shop }) {
  return (
    <>
      <PageHeader title="Saved" subtitle="Products you bookmarked to look at later." crumbs={[{ label: 'Shop', to: '/' }, { label: 'Saved' }]} />
      <section className="container lm-section">
        <ProductGrid
          products={saved}
          shop={shop}
          empty={
            <EmptyState
              icon="bi-bookmark"
              title="Nothing saved yet"
              text="Tap the bookmark on any product to keep it here."
              action={{ to: '/', label: 'Browse products' }}
            />
          }
        />
      </section>
    </>
  );
}
