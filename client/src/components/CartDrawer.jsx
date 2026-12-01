import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, CreditCard, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { formatINR } from '../api/client';
import { useStore } from '../context/StoreContext';
import QtyStepper from './QtyStepper';

const CHECKOUT_FIELDS = [
  { key: 'name', label: 'Full Name', placeholder: 'Alex Rivera', type: 'text' },
  { key: 'email', label: 'Email Address', placeholder: 'alex@atelier.dev', type: 'email' },
  { key: 'address', label: 'Street Address', placeholder: '42 MG Road, Indiranagar', type: 'text' },
  { key: 'country', label: 'Country', placeholder: 'India', type: 'text' },
];

export default function CartDrawer({ isOpen, onClose, onOrderSuccess }) {
  const { user, cart, cartLoading, updateCartQuantity, removeFromCart, clearCart, placeOrder } = useStore();
  const [step, setStep] = useState('cart');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', address: '', city: '', postalCode: '', country: 'India' });

  useEffect(() => {
    if (user) setForm((p) => ({ ...p, name: p.name || user.name || '', email: p.email || user.email || '' }));
  }, [user]);

  useEffect(() => {
    if (!isOpen && step === 'success') {
      setStep('cart');
      setConfirmedOrder(null);
    }
  }, [isOpen, step]);

  if (!isOpen) return null;
  const { items, summary } = cart;
  const freeProgress = Math.min(100, Math.round((summary.subtotal / summary.freeShippingThreshold) * 100));

  async function handleCheckoutSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const order = await placeOrder(form);
      setConfirmedOrder(order);
      setStep('success');
      onOrderSuccess?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="overlay" onClick={onClose}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Shopping Cart">
        <div className="drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {step === 'checkout' && (
              <button type="button" className="icon-btn" onClick={() => { setStep('cart'); setError(''); }} aria-label="Back to cart">
                <ArrowLeft size={16} />
              </button>
            )}
            <h2>
              {step === 'cart' && `Your Cart (${summary.itemCount})`}
              {step === 'checkout' && 'Checkout Details'}
              {step === 'success' && 'Order Confirmed'}
            </h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close drawer"><X size={16} /></button>
        </div>

        <div className="drawer-body">
          {step === 'success' && confirmedOrder ? (
            <div style={{ textAlign: 'center', padding: '20px 6px' }}>
              <CheckCircle2 size={48} color="var(--success)" style={{ margin: '0 auto 12px' }} />
              <h3 style={{ fontSize: 20, fontWeight: 800, marginBottom: 6 }}>Thank you, {confirmedOrder.customer.name}!</h3>
              <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)', marginBottom: 18 }}>
                Your order has been recorded and inventory has been updated.
              </p>
              <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 16, textAlign: 'left', marginBottom: 18 }}>
                <div className="summary-row"><span>Order Number</span><strong className="mono">{confirmedOrder.orderNumber}</strong></div>
                <div className="summary-row"><span>Items</span><span>{confirmedOrder.items.reduce((s, i) => s + i.quantity, 0)}</span></div>
                <div className="summary-row"><span>Ship To</span><span>{confirmedOrder.customer.city}, {confirmedOrder.customer.postalCode}</span></div>
                <div className="summary-row total" style={{ marginBottom: 0 }}><span>Total Paid</span><span className="mono">{formatINR(confirmedOrder.total)}</span></div>
              </div>
              <button type="button" className="btn btn-primary" style={{ width: '100%' }} onClick={() => { setStep('cart'); setConfirmedOrder(null); onClose(); }}>
                Continue Shopping
              </button>
            </div>
          ) : step === 'checkout' ? (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {error && <div className="alert-error">{error}</div>}
              {CHECKOUT_FIELDS.slice(0, 3).map(({ key, label, placeholder, type }) => (
                <div className="field" key={key}>
                  <label htmlFor={`chk-${key}`}>{label}</label>
                  <input id={`chk-${key}`} type={type} required value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} placeholder={placeholder} />
                </div>
              ))}
              <div className="field-row">
                <div className="field">
                  <label htmlFor="chk-city">City</label>
                  <input id="chk-city" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Bengaluru" />
                </div>
                <div className="field">
                  <label htmlFor="chk-zip">PIN Code</label>
                  <input id="chk-zip" required value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} placeholder="560038" />
                </div>
              </div>
              <div className="field">
                <label htmlFor="chk-country">Country</label>
                <input id="chk-country" required value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
              </div>
              <div style={{ marginTop: 6, padding: 12, borderRadius: 'var(--radius-sm)', background: 'var(--surface-muted)', fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                <strong style={{ color: 'var(--ink)' }}>Order Summary:</strong> {summary.itemCount} item(s) ·{' '}
                <span className="mono">{formatINR(summary.total)}</span> total (incl. GST &amp; shipping)
              </div>
            </form>
          ) : items.length === 0 ? (
            <div className="empty-state" style={{ marginTop: 24 }}>
              <ShoppingBag size={36} style={{ margin: '0 auto 10px', opacity: 0.45 }} />
              <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink)', marginBottom: 6 }}>Your cart is empty</h3>
              <p style={{ fontSize: 13.5, marginBottom: 16 }}>Add audio hardware, keyboards, or workspace objects from the catalog.</p>
              <button type="button" className="btn btn-primary" onClick={onClose}>Browse Catalog</button>
            </div>
          ) : (
            <>
              <div className="shipping-bar-box">
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                  <Truck size={15} color={summary.amountToFreeShipping === 0 ? 'var(--success)' : 'var(--ink)'} />
                  {summary.amountToFreeShipping === 0 ? (
                    <span style={{ color: 'var(--success)' }}>You unlocked Free Express Shipping!</span>
                  ) : (
                    <span>Add <strong className="mono">{formatINR(summary.amountToFreeShipping)}</strong> more for Free Shipping</span>
                  )}
                </div>
                <div className="progress-track"><div className="progress-fill" style={{ width: `${freeProgress}%` }} /></div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 6 }}>
                <button type="button" className="btn btn-ghost" style={{ height: 28, fontSize: 12, padding: '0 10px' }} onClick={clearCart} disabled={cartLoading}>
                  Clear all
                </button>
              </div>

              {items.map(({ product, quantity, lineTotal }) => (
                <div className="cart-item" key={product._id}>
                  <img src={product.image} alt={product.name} className="cart-item-img" />
                  <div>
                    <div className="cart-item-top">
                      <div>
                        <div className="cart-item-title">{product.name}</div>
                        <div className="mono" style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{formatINR(product.price)} each</div>
                      </div>
                      <button type="button" className="icon-btn" style={{ width: 28, height: 28 }} onClick={() => removeFromCart(product._id)} disabled={cartLoading} aria-label={`Remove ${product.name}`}>
                        <Trash2 size={13} />
                      </button>
                    </div>
                    <div className="cart-item-bottom">
                      <QtyStepper value={quantity} max={product.stock} disabled={cartLoading} compact onChange={(next) => updateCartQuantity(product._id, next)} />
                      <span className="mono" style={{ fontWeight: 700, fontSize: 14 }}>{formatINR(lineTotal)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        {step !== 'success' && items.length > 0 && (
          <div className="drawer-footer">
            <div className="summary-row"><span>Subtotal</span><span className="mono">{formatINR(summary.subtotal)}</span></div>
            <div className="summary-row"><span>Shipping</span><span className="mono">{summary.shippingCost === 0 ? 'FREE' : formatINR(summary.shippingCost)}</span></div>
            <div className="summary-row"><span>Estimated GST (18%)</span><span className="mono">{formatINR(summary.tax)}</span></div>
            <div className="summary-row total"><span>Total</span><span className="mono">{formatINR(summary.total)}</span></div>

            {step === 'cart' ? (
              <button type="button" className="btn btn-primary" style={{ width: '100%', height: 44 }} onClick={() => setStep('checkout')}>
                <CreditCard size={16} /><span>Proceed to Checkout</span>
              </button>
            ) : (
              <button type="submit" form="checkout-form" className="btn btn-primary" style={{ width: '100%', height: 44 }} disabled={submitting}>
                <CheckCircle2 size={16} /><span>{submitting ? 'Placing Order...' : `Place Order · ${formatINR(summary.total)}`}</span>
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
