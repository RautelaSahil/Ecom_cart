import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { apiRequest } from './api/client';
import { StoreProvider, useStore } from './context/StoreContext';
import Navbar from './components/Navbar';
import HeroBanner from './components/HeroBanner';
import FilterBar from './components/FilterBar';
import ProductCard from './components/ProductCard';
import ProductModal from './components/ProductModal';
import CartDrawer from './components/CartDrawer';
import AuthModal from './components/AuthModal';
import OrdersModal from './components/OrdersModal';
import AdminModal from './components/AdminModal';

const INITIAL_FILTERS = {
  search: '', category: 'All', minPrice: '', maxPrice: '', minRating: '', inStock: false, featuredOnly: false, sort: 'featured', page: 1,
};

function Storefront() {
  const { toast } = useStore();
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1, limit: 12 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [modal, setModal] = useState(null); // 'cart' | 'auth' | 'orders' | 'admin' | null

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(filters.search), 220);
    return () => clearTimeout(t);
  }, [filters.search]);

  const fetchCategories = useCallback(async () => {
    try {
      setCategories((await apiRequest('/products/categories')).categories || []);
    } catch {
      // Main catalog fetch surfaces API errors
    }
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const p = new URLSearchParams({ sort: filters.sort, page: String(filters.page), limit: '12' });
      if (debouncedSearch.trim()) p.set('search', debouncedSearch.trim());
      if (filters.category !== 'All') p.set('category', filters.category);
      if (filters.minPrice !== '') p.set('minPrice', filters.minPrice);
      if (filters.maxPrice !== '') p.set('maxPrice', filters.maxPrice);
      if (filters.minRating !== '') p.set('minRating', filters.minRating);
      if (filters.inStock) p.set('inStock', 'true');
      if (filters.featuredOnly) p.set('featured', 'true');

      const data = await apiRequest(`/products?${p}`);
      setProducts(data.products || []);
      setPagination(data.pagination || { total: 0, page: 1, pages: 1, limit: 12 });
    } catch (err) {
      setError(err.message || 'Unable to load product catalog');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, filters]);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);
  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const updateFilters = (patch) => setFilters((prev) => ({ ...prev, ...patch }));
  const resetFilters = () => setFilters(INITIAL_FILTERS);
  const totalCatalogCount = categories.reduce((sum, c) => sum + c.count, 0);
  const refreshAll = () => { fetchProducts(); fetchCategories(); };

  return (
    <>
      <Navbar
        searchQuery={filters.search}
        onSearchChange={(search) => updateFilters({ search, page: 1 })}
        onOpenCart={() => setModal('cart')}
        onOpenAuth={() => setModal('auth')}
        onOpenOrders={() => setModal('orders')}
        onOpenAdmin={() => setModal('admin')}
        onResetHome={resetFilters}
      />

      <main className="container">
        <HeroBanner
          onSelectCategory={(category) => updateFilters({ category, featuredOnly: false, page: 1 })}
          onShowFeatured={() => updateFilters({ featuredOnly: true, category: 'All', page: 1 })}
        />

        <FilterBar categories={categories} totalCatalogCount={totalCatalogCount || pagination.total} filters={filters} onChange={updateFilters} onReset={resetFilters} />

        <div className="results-meta">
          <span>
            Showing <strong>{products.length}</strong> of <strong>{pagination.total}</strong> products
            {filters.category !== 'All' ? ` in ${filters.category}` : ''}
            {debouncedSearch ? ` matching "${debouncedSearch}"` : ''}
          </span>
          <span className="mono" style={{ fontSize: 12 }}>Page {pagination.page} / {pagination.pages}</span>
        </div>

        {error && <div className="alert-error" style={{ marginBottom: 20 }}>{error}</div>}

        {loading ? (
          <div className="product-grid">{Array.from({ length: 8 }).map((_, i) => <div className="skeleton" key={i} />)}</div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)', marginBottom: 6 }}>No matching products found</h3>
            <p style={{ fontSize: 14, marginBottom: 16 }}>Try clearing your search query or adjusting the price and rating filters.</p>
            <button type="button" className="btn btn-primary" onClick={resetFilters}>Reset All Filters</button>
          </div>
        ) : (
          <div className="product-grid">
            {products.map((product) => <ProductCard key={product._id} product={product} onOpenDetail={setSelectedProduct} />)}
          </div>
        )}

        {pagination.pages > 1 && (
          <div className="pagination">
            <button type="button" className="btn btn-secondary" disabled={pagination.page <= 1} onClick={() => updateFilters({ page: pagination.page - 1 })}>
              <ChevronLeft size={15} /><span>Previous</span>
            </button>
            <span className="mono" style={{ fontSize: 13, padding: '0 10px' }}>{pagination.page} / {pagination.pages}</span>
            <button type="button" className="btn btn-secondary" disabled={pagination.page >= pagination.pages} onClick={() => updateFilters({ page: pagination.page + 1 })}>
              <span>Next</span><ChevronRight size={15} />
            </button>
          </div>
        )}
      </main>

      <footer className="footer">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <span>ATELIER // Built with MongoDB, Express, React &amp; Node.js (Prices in INR ₹)</span>
          <span className="mono">Demo login: alex@atelier.dev / password123</span>
        </div>
      </footer>

      <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
      <CartDrawer isOpen={modal === 'cart'} onClose={() => setModal(null)} onOrderSuccess={refreshAll} />
      <AuthModal isOpen={modal === 'auth'} onClose={() => setModal(null)} />
      <OrdersModal isOpen={modal === 'orders'} onClose={() => setModal(null)} />
      <AdminModal isOpen={modal === 'admin'} onClose={() => setModal(null)} products={products} onCatalogUpdated={refreshAll} />

      {toast && <div className={`toast ${toast.type === 'error' ? 'error' : ''}`} role="status">{toast.message}</div>}
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Storefront />
    </StoreProvider>
  );
}
