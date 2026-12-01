import { useEffect, useState } from 'react';
import { Package, X } from 'lucide-react';
import { apiRequest, formatINR } from '../api/client';

export default function OrdersModal({ isOpen, onClose }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    apiRequest('/orders')
      .then((d) => setOrders(d.orders || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="overlay center" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-header">
          <h2>Order History</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>

        <div style={{ padding: 22 }}>
          {loading ? (
            <p style={{ color: 'var(--ink-muted)', fontSize: 14 }}>Loading orders...</p>
          ) : orders.length === 0 ? (
            <div className="empty-state">
              <Package size={36} style={{ margin: '0 auto 10px', opacity: 0.45 }} />
              <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink)' }}>No orders yet</h3>
              <p style={{ fontSize: 13.5, marginTop: 4 }}>Completed checkouts for your account or browser session will appear here.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {orders.map((order) => (
                <div key={order._id} style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 16, background: 'var(--bg)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
                    <div>
                      <span className="mono" style={{ fontWeight: 700, fontSize: 14 }}>{order.orderNumber}</span>
                      <span style={{ marginLeft: 10, fontSize: 12, color: 'var(--ink-muted)' }}>{new Date(order.createdAt).toLocaleString('en-IN')}</span>
                    </div>
                    <span className="badge badge-new" style={{ textTransform: 'capitalize' }}>{order.status}</span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 10 }}>
                    {order.items.map((item) => (
                      <div key={`${order._id}-${item.sku}`} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                        <span>{item.quantity}x {item.name}</span>
                        <span className="mono">{formatINR(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 8, borderTop: '1px solid var(--border)', fontWeight: 700, fontSize: 14 }}>
                    <span style={{ fontWeight: 500, fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                      Ship to: {order.customer.address}, {order.customer.city}
                    </span>
                    <span className="mono">Total: {formatINR(order.total)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
