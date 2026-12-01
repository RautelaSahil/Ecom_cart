import { useState } from 'react';
import { Check, ShoppingCart, Star, X } from 'lucide-react';
import { formatINR } from '../api/client';
import { useStore } from '../context/StoreContext';
import QtyStepper from './QtyStepper';

export default function ProductModal({ product, onClose }) {
  const { addToCart, getItemQuantity, cartLoading } = useStore();
  const [qty, setQty] = useState(1);
  if (!product) return null;

  const inCart = getItemQuantity(product._id);
  const remainingAddable = Math.max(0, product.stock - inCart);
  const specEntries = product.specs ? Object.entries(product.specs) : [];

  return (
    <div className="overlay center" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-header">
          <div>
            <span className="mono" style={{ fontSize: 11, color: 'var(--ink-muted)' }}>{product.sku} · {product.category}</span>
            <h2>{product.name}</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal"><X size={16} /></button>
        </div>

        <div className="detail-grid">
          <div>
            <img src={product.image} alt={product.name} className="detail-img" />
            {product.tags?.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
                {product.tags.map((tag) => (
                  <span key={tag} style={{ fontSize: 11, padding: '3px 9px', borderRadius: 999, background: 'var(--surface-muted)', color: 'var(--ink-secondary)' }}>
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-secondary)' }}>{product.brand}</span>
              <span className="product-rating" style={{ fontSize: 13 }}>
                <Star size={14} fill="#f59e0b" color="#f59e0b" />
                <span>{product.rating.toFixed(1)}</span>
                <span style={{ color: 'var(--ink-muted)', fontWeight: 400 }}>({product.numReviews} reviews)</span>
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 12 }}>
              <span className="mono" style={{ fontSize: 28, fontWeight: 800 }}>{formatINR(product.price)}</span>
              {product.originalPrice && <span className="price-original mono" style={{ fontSize: 16 }}>{formatINR(product.originalPrice)}</span>}
            </div>

            <p style={{ fontSize: 14, color: 'var(--ink-secondary)', lineHeight: 1.6 }}>{product.description}</p>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 14, fontSize: 13, fontWeight: 600, color: product.stock > 0 ? 'var(--success)' : 'var(--danger)' }}>
              <Check size={14} />
              <span>{product.stock > 0 ? `${product.stock} in stock (${inCart} currently in your cart)` : 'Currently out of stock'}</span>
            </div>

            {specEntries.length > 0 && (
              <div className="specs-table">
                {specEntries.map(([k, v]) => (
                  <div className="spec-row" key={k}>
                    <span className="spec-key">{k}</span>
                    <span className="spec-val">{v}</span>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', gap: 12, marginTop: 'auto', paddingTop: 20 }}>
              <QtyStepper value={qty} min={1} max={Math.max(1, remainingAddable)} onChange={setQty} />
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1, height: 42 }}
                disabled={remainingAddable <= 0 || cartLoading}
                onClick={async () => (await addToCart(product._id, qty)) && onClose()}
              >
                <ShoppingCart size={16} />
                <span>
                  {product.stock <= 0 ? 'Out of Stock' : remainingAddable <= 0 ? 'Max Stock in Cart' : `Add to Cart · ${formatINR(product.price * qty)}`}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
