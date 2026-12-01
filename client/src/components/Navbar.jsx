import { Package, Search, Shield, ShoppingBag, User, X } from 'lucide-react';
import { formatINR } from '../api/client';
import { useStore } from '../context/StoreContext';

export default function Navbar({ searchQuery, onSearchChange, onOpenCart, onOpenAuth, onOpenOrders, onOpenAdmin, onResetHome }) {
  const { user, cart, logout } = useStore();
  const { itemCount, subtotal } = cart.summary;

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <button className="brand" onClick={onResetHome} type="button">
          <span className="brand-mark">A</span>
          <span className="brand-text">
            <span className="brand-name">ATELIER</span>
            <span className="brand-sub">Hardware &amp; Workspace</span>
          </span>
        </button>

        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search headphones, keyboards, watches, USB-C..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search products"
          />
          {searchQuery && (
            <button type="button" className="search-clear" onClick={() => onSearchChange('')} aria-label="Clear search">
              <X size={13} />
            </button>
          )}
        </div>

        <nav className="nav-actions">
          <button type="button" className="btn btn-ghost" onClick={onOpenOrders}>
            <Package size={16} />
            <span>Orders</span>
          </button>

          {user?.role === 'admin' && (
            <button type="button" className="btn btn-secondary" onClick={onOpenAdmin}>
              <Shield size={15} />
              <span>Admin</span>
            </button>
          )}

          {user ? (
            <button type="button" className="btn btn-secondary" onClick={logout} title="Click to sign out">
              <User size={15} />
              <span>{user.name.split(' ')[0]} · Sign out</span>
            </button>
          ) : (
            <button type="button" className="btn btn-secondary" onClick={onOpenAuth}>
              <User size={15} />
              <span>Sign In</span>
            </button>
          )}

          <button type="button" className="btn btn-primary cart-trigger" onClick={onOpenCart} aria-label="Open shopping cart">
            <ShoppingBag size={16} />
            <span>Cart</span>
            <span className="mono" style={{ opacity: 0.85, fontSize: 12 }}>{formatINR(subtotal)}</span>
            <span className="cart-badge">{itemCount}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
