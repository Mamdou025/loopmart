import React from 'react';
import { useParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import ProductGrid from '../components/ProductGrid';
import EmptyState from '../components/EmptyState';
import { capitalize } from '../format';

export default function CategoryPage({ products, shop }) {
  const { name } = useParams();
  const items = products.filter((p) => p.category === name);

  return (
    <>
      <PageHeader
        title={capitalize(name)}
        subtitle={`${items.length} ${items.length === 1 ? 'product' : 'products'}`}
        crumbs={[{ label: 'Shop', to: '/' }, { label: capitalize(name) }]}
      />
      <section className="container lm-section">
        <ProductGrid
          products={items}
          shop={shop}
          empty={<EmptyState title="Nothing here yet" text="This category has no products." action={{ to: '/', label: 'Back to the shop' }} />}
        />
      </section>
    </>
  );
}
