import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Product name is required'], trim: true, maxlength: 140 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, required: [true, 'Product description is required'], maxlength: 2000 },
    price: { type: Number, required: [true, 'Product price is required'], min: [0, 'Price cannot be negative'] },
    originalPrice: { type: Number, min: 0, default: null },
    category: { type: String, required: [true, 'Category is required'], trim: true, index: true },
    brand: { type: String, required: true, trim: true },
    stock: { type: Number, required: true, min: [0, 'Stock cannot be negative'], default: 0 },
    rating: { type: Number, min: 0, max: 5, default: 4.5 },
    numReviews: { type: Number, min: 0, default: 0 },
    image: { type: String, required: true },
    badge: { type: String, enum: ['New', 'Bestseller', 'Sale', 'Limited', null], default: null },
    featured: { type: Boolean, default: false, index: true },
    specs: { type: Map, of: String, default: {} },
    tags: { type: [String], default: [] },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text', brand: 'text', tags: 'text' });

export default mongoose.model('Product', productSchema);
