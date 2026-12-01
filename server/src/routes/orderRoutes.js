import { Router } from 'express';
import Cart from '../models/Cart.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { optionalAuth } from '../middleware/auth.js';
import { calculateTotals, resolveCartOwner } from '../utils/cartHelpers.js';

const router = Router();
router.use(optionalAuth);

router.post('/', async (req, res, next) => {
  try {
    const owner = resolveCartOwner(req);
    if (!owner) return res.status(400).json({ message: 'Cart session or authentication required' });

    const { customer } = req.body;
    if (!customer?.name?.trim() || !customer?.email?.trim() || !customer?.address?.trim() || !customer?.city?.trim() || !customer?.postalCode?.trim()) {
      return res.status(400).json({ message: 'Complete shipping details (name, email, address, city, postalCode) are required' });
    }

    const cart = await Cart.findOne(owner).populate('items.product');
    const validItems = cart?.items.filter((i) => i.product) || [];
    if (validItems.length === 0) return res.status(400).json({ message: 'Your cart is empty' });

    const decremented = [];
    for (const item of validItems) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.product._id, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );
      if (!updated) {
        await Promise.all(decremented.map((d) => Product.updateOne({ _id: d.productId }, { $inc: { stock: d.quantity } })));
        return res.status(409).json({ message: `Insufficient stock for "${item.product.name}". Available: ${item.product.stock}` });
      }
      decremented.push({ productId: item.product._id, quantity: item.quantity });
    }

    const totals = calculateTotals(validItems);
    const order = await Order.create({
      orderNumber: `ORD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      user: req.user ? req.user._id : null,
      sessionId: req.user ? null : owner.sessionId,
      customer: {
        name: customer.name.trim(),
        email: customer.email.trim().toLowerCase(),
        address: customer.address.trim(),
        city: customer.city.trim(),
        postalCode: customer.postalCode.trim(),
        country: customer.country?.trim() || 'India',
      },
      items: validItems.map((i) => ({
        product: i.product._id,
        name: i.product.name,
        sku: i.product.sku,
        image: i.product.image,
        price: i.product.price,
        quantity: i.quantity,
      })),
      subtotal: totals.subtotal,
      shippingCost: totals.shippingCost,
      tax: totals.tax,
      total: totals.total,
      status: 'confirmed',
    });

    cart.items = [];
    await cart.save();
    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const owner = resolveCartOwner(req);
    if (!owner) return res.json({ orders: [] });
    res.json({ orders: await Order.find(owner).sort({ createdAt: -1 }).limit(25) });
  } catch (err) {
    next(err);
  }
});

export default router;
