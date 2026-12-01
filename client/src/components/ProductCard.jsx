import { ShoppingCart, Star } from 'lucide-react';
import { formatINR } from '../api/client';
import { useStore } from '../context/StoreContext';
import QtyStepper from './QtyStepper';

export default function ProductCard({ product, onOpenDetail }) {
  const { getItemQuantity, addToCart, updateCartQuantity, cartLoading } = useStore();
  const inCartQty = getItemQuantity(product._id);
  const isOut = product.stock <= 0;
  const discountPct = product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <article className="product-card">
      <div className="product-media" onClick={() => onOpenDetail(product)}>
        <img src={product.image} alt={product.name} loading="lazy" />
        <div className="badge-stack">
          {product.badge && <span className={`badge badge-${product.badge.toLowerCase()}`}>{product.badge}</span>}
          {discountPct > 0 && <span className="badge badge-sale">-{discountPct}%</span>}
        </div>
        {isOut && <span className="stock-chip out">Out of stock</span>}
        {product.stock > 0 && product.stock <= 5 && <span className="stock-chip">Only {product.stock} left</span>}
      </div>

      <div className="product-body">
        <div className="product-meta-row">
          <span>{product.category} · {product.brand}</span>
          <span className="product-rating">
            <Star size={12} fill="#f59e0b" color="#f59e0b" />
            <span>{product.rating.toFixed(1)}</span>
            <span style={{ color: 'var(--ink-muted)', fontWeight: 400 }}>({product.numReviews})</span>
          </span>
        </div>

        <h3 className="product-title" onClick={() => onOpenDetail(product)}>{product.name}</h3>
        <p className="product-desc">{product.description}</p>

        <div className="product-footer">
          <div className="price-block">
            <span className="price-current mono">{formatINR(product.price)}</span>
            {product.originalPrice && <span className="price-original mono">{formatINR(product.originalPrice)}</span>}
          </div>

          {inCartQty > 0 ? (
            <QtyStepper
              value={inCartQty}
              max={product.stock}
              disabled={cartLoading}
              onChange={(next) => updateCartQuantity(product._id, next)}
              label={`Quantity for ${product.name}`}
            />
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              style={{ height: 36, padding: '0 14px', fontSize: 13 }}
              disabled={isOut || cartLoading}
              onClick={() => addToCart(product._id, 1)}
            >
              <ShoppingCart size={14} />
              <span>{isOut ? 'Sold Out' : 'Add'}</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
