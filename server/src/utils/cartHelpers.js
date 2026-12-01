import Cart from '../models/Cart.js';

export const FREE_SHIPPING_THRESHOLD = 10000;
export const STANDARD_SHIPPING_COST = 499;
export const TAX_RATE = 0.18;

export function resolveCartOwner(req) {
  if (req.user) return { user: req.user._id };
  const sessionId = (req.headers['x-cart-session'] || '').trim();
  return sessionId.length >= 6 && sessionId.length <= 128 ? { sessionId } : null;
}

export async function findOrCreateCart(owner) {
  return (await Cart.findOne(owner)) || Cart.create({ ...owner, items: [] });
}

export function calculateTotals(items) {
  const subtotal = Math.round(items.reduce((s, i) => s + i.product.price * i.quantity, 0));
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);
  const shippingCost = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_COST;
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + shippingCost + tax;
  const amountToFreeShipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FREE_SHIPPING_THRESHOLD - subtotal;

  return {
    itemCount,
    subtotal,
    shippingCost,
    tax,
    total,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    amountToFreeShipping,
  };
}

export async function serializeCart(cart) {
  await cart.populate('items.product');
  let dirty = false;
  const validItems = [];

  for (const item of cart.items) {
    if (!item.product || item.product.stock <= 0) {
      dirty = true;
      continue;
    }
    if (item.quantity > item.product.stock) {
      item.quantity = item.product.stock;
      dirty = true;
    }
    validItems.push(item);
  }

  if (dirty) {
    cart.items = validItems.map((i) => ({ product: i.product._id, quantity: i.quantity }));
    await cart.save();
  }

  return {
    id: cart._id,
    items: validItems.map((i) => ({
      product: i.product,
      quantity: i.quantity,
      lineTotal: Math.round(i.product.price * i.quantity),
    })),
    summary: calculateTotals(validItems),
  };
}
