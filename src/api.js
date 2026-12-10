// Talks to the Loopmart server (the server/ folder).
// In development it expects the server on http://localhost:4000 (npm run dev in server/).
// Set REACT_APP_API_URL to point at a server somewhere else.
const API =
  process.env.REACT_APP_API_URL ||
  (process.env.NODE_ENV === 'development' ? 'http://localhost:4000' : '');

// The server uses English names and prices in cents; the old UI uses
// French names and prices in dollars. This turns one into the other.
function toShopProduct(p) {
  return {
    id: p.id,
    titre: p.title,
    description: p.description,
    montant: p.price_cents / 100,
    category: p.category,
    src: p.image_url,
    auteur: p.seller,
    profil: p.seller_avatar,
    stock: p.stock,
  };
}

export async function fetchProducts() {
  const res = await fetch(`${API}/products`);
  if (!res.ok) throw new Error(`Server answered ${res.status}`);
  const data = await res.json();
  return data.map(toShopProduct);
}

// Returns { ok: true, order } or { ok: false, message } (e.g. out of stock).
export async function placeOrder(customerName, cart) {
  const res = await fetch(`${API}/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customerName,
      items: cart.map((item) => ({ productId: item.id, qty: item.qty })),
    }),
  });
  const body = await res.json().catch(() => ({}));
  if (res.ok) return { ok: true, order: body };
  return { ok: false, message: body.message || `Could not place the order (error ${res.status})` };
}

// Adds a product (the "Sell" page). Returns { ok: true, product } or { ok: false, message }.
export async function createProduct(form) {
  const res = await fetch(`${API}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: form.titre,
      description: form.description,
      price_cents: Math.round(Number(form.montant) * 100),
      category: form.category.trim().toLowerCase(),
      image_url: form.src,
      seller: form.auteur,
      seller_avatar: form.profil,
      stock: Number(form.stock),
    }),
  });
  const body = await res.json().catch(() => ({}));
  if (res.ok) return { ok: true, product: toShopProduct(body) };
  return { ok: false, message: body.message || `Could not save the product (error ${res.status})` };
}
