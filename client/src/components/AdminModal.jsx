import { useState } from 'react';
import { PlusCircle, Trash2, X } from 'lucide-react';
import { apiRequest, formatINR } from '../api/client';
import { useStore } from '../context/StoreContext';

const INITIAL_FORM = { name: '', brand: 'Atelier Studio', category: 'Electronics', price: '', stock: '15', description: '', badge: 'New' };

export default function AdminModal({ isOpen, onClose, products, onCatalogUpdated }) {
  const { showToast } = useStore();
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  async function handleCreate(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await apiRequest('/products', {
        method: 'POST',
        body: JSON.stringify({ ...form, price: Number(form.price), stock: Number(form.stock), image: '/images/default-product.svg', featured: true }),
      });
      showToast('Product created');
      setForm(INITIAL_FORM);
      onCatalogUpdated();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id, name) {
    try {
      await apiRequest(`/products/${id}`, { method: 'DELETE' });
      showToast(`Deleted "${name}"`);
      onCatalogUpdated();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  return (
    <div className="overlay center" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-header">
          <h2>Admin Catalog Manager</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>

        <form className="form-stack" onSubmit={handleCreate}>
          <h3 style={{ fontSize: 15, fontWeight: 700 }}>Add New Product</h3>
          {error && <div className="alert-error">{error}</div>}

          <div className="field-row">
            <div className="field">
              <label>Product Name</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Studio Acoustic Stand" />
            </div>
            <div className="field">
              <label>Brand</label>
              <input required value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label>Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {['Audio', 'Electronics', 'Wearables', 'Home & Desk', 'Accessories'].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Badge</label>
              <select value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })}>
                {['New', 'Bestseller', 'Sale', 'Limited'].map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label>Price (₹)</label>
              <input type="number" min="1" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="12999" />
            </div>
            <div className="field">
              <label>Initial Stock</label>
              <input type="number" min="0" required value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
            </div>
          </div>

          <div className="field">
            <label>Description</label>
            <textarea rows={2} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Concise description of materials and performance..." />
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            <PlusCircle size={15} /><span>{saving ? 'Creating...' : 'Create Product'}</span>
          </button>
        </form>

        <div style={{ padding: '0 22px 22px' }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>Current Page Products ({products.length})</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 220, overflowY: 'auto' }}>
            {products.map((p) => (
              <div key={p._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', fontSize: 13 }}>
                <div>
                  <strong>{p.name}</strong>{' '}
                  <span className="mono" style={{ color: 'var(--ink-muted)' }}>· {formatINR(p.price)} · Stock: {p.stock}</span>
                </div>
                <button type="button" className="btn btn-danger" style={{ height: 30, padding: '0 10px', fontSize: 12 }} onClick={() => handleDelete(p._id, p.name)}>
                  <Trash2 size={13} /><span>Delete</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
