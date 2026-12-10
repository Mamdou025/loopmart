// Step 1: placing an order. The rule: the last item is never sold twice.
//
// How: everything happens inside ONE transaction ("all of these steps or none").
// For each item we run a single conditional update:
//     UPDATE products SET stock = stock - qty WHERE id = ? AND stock >= qty
// The check ("is there enough?") and the change ("take it") are one statement,
// so two buyers can never both see "1 left" and both take it. If any item is
// short, we throw, the transaction rolls back, and no stock is taken at all.

class OrderError extends Error {
  constructor(status, code, message, details = {}) {
    super(message);
    this.status = status; // HTTP status to send back
    this.code = code;
    this.details = details;
  }
}

function createOrderService(db) {
  const findProduct = db.prepare('SELECT id, title, price_cents, stock FROM products WHERE id = ?');
  const takeStock = db.prepare(
    'UPDATE products SET stock = stock - @qty WHERE id = @id AND stock >= @qty'
  );
  const insertOrder = db.prepare(
    'INSERT INTO orders (customer_name, total_cents) VALUES (?, ?)'
  );
  const insertItem = db.prepare(
    'INSERT INTO order_items (order_id, product_id, qty, price_cents) VALUES (?, ?, ?, ?)'
  );

  const placeOrderTx = db.transaction((customerName, items) => {
    let total = 0;
    const lines = [];
    for (const { productId, qty } of items) {
      const product = findProduct.get(productId);
      if (!product) {
        throw new OrderError(404, 'unknown_product', `Product ${productId} does not exist`, { productId });
      }
      const { changes } = takeStock.run({ id: productId, qty });
      if (changes === 0) {
        const message = product.stock === 0
          ? `"${product.title}" is sold out`
          : `Only ${product.stock} left of "${product.title}"`;
        throw new OrderError(409, 'out_of_stock', message, {
          productId,
          title: product.title,
          available: product.stock,
          requested: qty,
        });
      }
      total += product.price_cents * qty;
      lines.push({ productId, title: product.title, qty, price_cents: product.price_cents });
    }
    const orderId = insertOrder.run(customerName, total).lastInsertRowid;
    for (const l of lines) insertItem.run(orderId, l.productId, l.qty, l.price_cents);
    return getOrder(orderId);
  });

  function placeOrder(body) {
    const { customerName, items } = validate(body);
    // .immediate = take the write lock at the start, so two processes sharing
    // the database file queue up instead of tripping over each other.
    return placeOrderTx.immediate(customerName, items);
  }

  function getOrder(id) {
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    if (!order) return null;
    order.items = db
      .prepare(
        `SELECT oi.product_id, p.title, oi.qty, oi.price_cents
         FROM order_items oi JOIN products p ON p.id = oi.product_id
         WHERE oi.order_id = ?`
      )
      .all(id);
    return order;
  }

  function listOrders() {
    return db.prepare('SELECT * FROM orders ORDER BY id DESC').all();
  }

  return { placeOrder, getOrder, listOrders };
}

// Checks the request body and merges repeated products ([{1,x1},{1,x2}] -> {1,x3}).
function validate(body) {
  const bad = (msg) => new OrderError(400, 'bad_request', msg);
  if (!body || typeof body !== 'object') throw bad('Body must be JSON');
  const customerName = typeof body.customerName === 'string' ? body.customerName.trim() : '';
  if (!customerName) throw bad('customerName is required');
  if (!Array.isArray(body.items) || body.items.length === 0) throw bad('items must be a non-empty list');

  const merged = new Map();
  for (const item of body.items) {
    const productId = Number(item && item.productId);
    const qty = Number(item && item.qty);
    if (!Number.isInteger(productId) || productId <= 0) throw bad('each item needs a valid productId');
    if (!Number.isInteger(qty) || qty <= 0) throw bad('each item needs a qty of 1 or more');
    merged.set(productId, (merged.get(productId) || 0) + qty);
  }
  const items = [...merged].map(([productId, qty]) => ({ productId, qty }));
  return { customerName, items };
}

module.exports = { createOrderService, OrderError };
