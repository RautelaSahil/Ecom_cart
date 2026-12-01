import { Router } from 'express';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { optionalAuth, protect } from '../middleware/auth.js';
import { findOrCreateCart, resolveCartOwner, serializeCart } from '../utils/cartHelpers.js';

const router = Router();
const asyncRoute = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function requireCartOwner(req, res, next) {
  const owner = resolveCartOwner(req);
  if (!owner) return res.status(400).json({ message: 'Missing x-cart-session header or authentication token' });
  req.cartOwner = owner;
  next();
}

router.use(optionalAuth);

router.get('/', requireCartOwner, asyncRoute(async (req, res) => {
  res.json(await serializeCart(await findOrCreateCart(req.cartOwner)));
}));

router.post('/items', requireCartOwner, asyncRoute(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const qty = parseInt(quantity, 10);
  if (!productId || !Number.isInteger(qty) || qty < 1) {
    return res.status(400).json({ message: 'Valid productId and positive integer quantity are required' });
  }

  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  if (product.stock < 1) return res.status(400).json({ message: 'Product is currently out of stock' });

  const cart = await findOrCreateCart(req.cartOwner);
  const existing = cart.items.find((i) => i.product.toString() === productId);
  const desiredQty = (existing ? existing.quantity : 0) + qty;
  if (desiredQty > product.stock) {
    return res.status(400).json({ message: `Only ${product.stock} unit(s) available in stock` });
  }

  if (existing) existing.quantity = desiredQty;
  else cart.items.push({ product: product._id, quantity: qty });

  await cart.save();
  res.json(await serializeCart(cart));
}));

router.patch('/items/:productId', requireCartOwner, asyncRoute(async (req, res) => {
  const { productId } = req.params;
  const qty = parseInt(req.body.quantity, 10);
  if (!Number.isInteger(qty) || qty < 0) {
    return res.status(400).json({ message: 'Quantity must be a non-negative integer' });
  }

  const cart = await findOrCreateCart(req.cartOwner);
  const index = cart.items.findIndex((i) => i.product.toString() === productId);
  if (index === -1) return res.status(404).json({ message: 'Item not found in cart' });

  if (qty === 0) {
    cart.items.splice(index, 1);
  } else {
    const product = await Product.findById(productId);
    if (!product) {
      cart.items.splice(index, 1);
      await cart.save();
      return res.status(404).json({ message: 'Product no longer exists' });
    }
    if (qty > product.stock) return res.status(400).json({ message: `Only ${product.stock} unit(s) available in stock` });
    cart.items[index].quantity = qty;
  }

  await cart.save();
  res.json(await serializeCart(cart));
}));

router.delete('/items/:productId', requireCartOwner, asyncRoute(async (req, res) => {
  const cart = await findOrCreateCart(req.cartOwner);
  cart.items = cart.items.filter((i) => i.product.toString() !== req.params.productId);
  await cart.save();
  res.json(await serializeCart(cart));
}));

router.delete('/', requireCartOwner, asyncRoute(async (req, res) => {
  const cart = await findOrCreateCart(req.cartOwner);
  cart.items = [];
  await cart.save();
  res.json(await serializeCart(cart));
}));

router.post('/merge', protect, asyncRoute(async (req, res) => {
  const sessionId = (req.headers['x-cart-session'] || req.body?.sessionId || '').trim();
  const userCart = await findOrCreateCart({ user: req.user._id });

  if (sessionId) {
    const guestCart = await Cart.findOne({ sessionId });
    if (guestCart?.items.length) {
      for (const guestItem of guestCart.items) {
        const product = await Product.findById(guestItem.product);
        if (!product || product.stock <= 0) continue;
        const existing = userCart.items.find((i) => i.product.toString() === guestItem.product.toString());
        if (existing) existing.quantity = Math.min(product.stock, existing.quantity + guestItem.quantity);
        else userCart.items.push({ product: guestItem.product, quantity: Math.min(product.stock, guestItem.quantity) });
      }
      await userCart.save();
      await Cart.deleteOne({ _id: guestCart._id });
    }
  }

  res.json(await serializeCart(userCart));
}));

export default router;
