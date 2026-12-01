import { RotateCcw, SlidersHorizontal } from 'lucide-react';

export default function FilterBar({ categories, totalCatalogCount, filters, onChange, onReset }) {
  const hasActive =
    filters.category !== 'All' || filters.minPrice !== '' || filters.maxPrice !== '' ||
    filters.minRating !== '' || filters.inStock || filters.featuredOnly || filters.search !== '';

  return (
    <section className="filter-section" id="catalog-section">
      <div className="category-pills">
        <button type="button" className={`pill ${filters.category === 'All' ? 'active' : ''}`} onClick={() => onChange({ category: 'All', page: 1 })}>
          <span>All Products</span>
          <span className="pill-count">{totalCatalogCount}</span>
        </button>
        {categories.map((cat) => (
          <button key={cat.name} type="button" className={`pill ${filters.category === cat.name ? 'active' : ''}`} onClick={() => onChange({ category: cat.name, page: 1 })}>
            <span>{cat.name}</span>
            <span className="pill-count">{cat.count}</span>
          </button>
        ))}
      </div>

      <div className="filter-controls">
        <div className="filter-group">
          <span className="filter-field" style={{ fontWeight: 700, color: 'var(--ink)' }}>
            <SlidersHorizontal size={14} /> Filters:
          </span>

          <label className="filter-field">
            <span>Min ₹</span>
            <input type="number" min="0" placeholder="0" className="mini-input mono" value={filters.minPrice} onChange={(e) => onChange({ minPrice: e.target.value, page: 1 })} />
          </label>

          <label className="filter-field">
            <span>Max ₹</span>
            <input type="number" min="0" placeholder="40000" className="mini-input mono" value={filters.maxPrice} onChange={(e) => onChange({ maxPrice: e.target.value, page: 1 })} />
          </label>

          <label className="filter-field">
            <span>Rating</span>
            <select className="select-input" value={filters.minRating} onChange={(e) => onChange({ minRating: e.target.value, page: 1 })}>
              <option value="">Any rating</option>
              <option value="4.8">4.8★ &amp; up</option>
              <option value="4.6">4.6★ &amp; up</option>
              <option value="4.5">4.5★ &amp; up</option>
            </select>
          </label>

          <label className="checkbox-label">
            <input type="checkbox" checked={filters.inStock} onChange={(e) => onChange({ inStock: e.target.checked, page: 1 })} />
            <span>In stock only</span>
          </label>

          <label className="checkbox-label">
            <input type="checkbox" checked={filters.featuredOnly} onChange={(e) => onChange({ featuredOnly: e.target.checked, page: 1 })} />
            <span>Featured</span>
          </label>
        </div>

        <div className="filter-group">
          {hasActive && (
            <button type="button" className="btn btn-ghost" style={{ height: 34 }} onClick={onReset}>
              <RotateCcw size={13} />
              <span>Reset</span>
            </button>
          )}
          <label className="filter-field">
            <span>Sort</span>
            <select className="select-input" value={filters.sort} onChange={(e) => onChange({ sort: e.target.value, page: 1 })}>
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest</option>
            </select>
          </label>
        </div>
      </div>
    </section>
  );
}
