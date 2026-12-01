import { Router } from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import { adminOnly, protect } from '../middleware/auth.js';

const router = Router();
const SORT_MAP = {
  featured: { featured: -1, rating: -1, createdAt: -1 },
  newest: { createdAt: -1 },
  'price-asc': { price: 1 },
  'price-desc': { price: -1 },
  rating: { rating: -1, numReviews: -1 },
};

const asyncRoute = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

router.get(
  '/categories',
  asyncRoute(async (_req, res) => {
    const [categories, bounds] = await Promise.all([
      Product.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
        { $project: { _id: 0, name: '$_id', count: 1 } },
      ]),
      Product.aggregate([{ $group: { _id: null, minPrice: { $min: '$price' }, maxPrice: { $max: '$price' } } }]),
    ]);
    res.json({
      categories,
      priceRange: bounds[0]
        ? { min: Math.floor(bounds[0].minPrice), max: Math.ceil(bounds[0].maxPrice) }
        : { min: 0, max: 50000 },
    });
  })
);

router.get(
  '/',
  asyncRoute(async (req, res) => {
    const { search = '', category = '', minPrice, maxPrice, minRating, inStock, featured, sort = 'featured', page = '1', limit = '12' } = req.query;
    const filter = {};

    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { description: regex }, { brand: regex }, { category: regex }, { tags: regex }];
    }
    if (category && category !== 'All') filter.category = category;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (minRating) filter.rating = { $gte: Number(minRating) };
    if (inStock === 'true') filter.stock = { $gt: 0 };
    if (featured === 'true') filter.featured = true;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(48, Math.max(1, parseInt(limit, 10) || 12));

    const [products, total] = await Promise.all([
      Product.find(filter).sort(SORT_MAP[sort] || SORT_MAP.featured).skip((pageNum - 1) * limitNum).limit(limitNum),
      Product.countDocuments(filter),
    ]);

    res.json({
      products,
      pagination: { total, page: pageNum, limit: limitNum, pages: Math.max(1, Math.ceil(total / limitNum)) },
    });
  })
);

router.get(
  '/:idOrSlug',
  asyncRoute(async (req, res) => {
    const { idOrSlug } = req.params;
    const query = mongoose.isValidObjectId(idOrSlug) ? { _id: idOrSlug } : { slug: idOrSlug.toLowerCase() };
    const product = await Product.findOne(query);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  })
);

router.post(
  '/',
  protect,
  adminOnly,
  asyncRoute(async (req, res) => {
    const { name, sku, description, price, originalPrice, category, brand, stock, image, badge, featured, specs, tags } = req.body;
    const baseSlug = (name || 'product').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const product = await Product.create({
      name,
      slug: `${baseSlug}-${Date.now().toString(36).slice(-4)}`,
      sku: sku || `SKU-${Date.now().toString(36).toUpperCase()}`,
      description,
      price,
      originalPrice: originalPrice || null,
      category,
      brand: brand || 'Atelier Studio',
      stock: stock ?? 10,
      image: image || '/images/default-product.svg',
      badge: badge || null,
      featured: Boolean(featured),
      specs: specs || {},
      tags: Array.isArray(tags) ? tags : [],
    });
    res.status(201).json(product);
  })
);

router.put(
  '/:id',
  protect,
  adminOnly,
  asyncRoute(async (req, res) => {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json(product);
  })
);

router.delete(
  '/:id',
  protect,
  adminOnly,
  asyncRoute(async (req, res) => {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted', id: product._id });
  })
);

export default router;
