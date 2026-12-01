import { ArrowDown, Sparkles } from 'lucide-react';

const PERKS = [
  ['Shipping Threshold', 'Free over ₹10,000'],
  ['Catalog Stock', 'Live MongoDB Sync'],
  ['Guest & Member Cart', 'Auto-Merge on Login'],
  ['Warranty', '2-Year Studio Care'],
];

export default function HeroBanner({ onSelectCategory, onShowFeatured }) {
  return (
    <section className="hero">
      <div style={{ position: 'relative', zIndex: 1 }}>
        <div className="hero-eyebrow">
          <Sparkles size={14} />
          <span>2026 Studio Collection</span>
        </div>
        <h1>Precision hardware for focused work and listening.</h1>
        <p>Curated audio gear, machined input devices, and architectural workspace objects—persisted in real time with live inventory and instant checkout.</p>
        <div className="hero-cta-row">
          <button
            type="button"
            className="btn hero-btn-light"
            onClick={() => {
              onShowFeatured();
              document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <span>Explore Featured</span>
            <ArrowDown size={15} />
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ color: '#e2e8f0', borderColor: 'rgba(255,255,255,0.2)' }}
            onClick={() => onSelectCategory('Audio')}
          >
            Browse Audio
          </button>
        </div>
      </div>

      <div className="hero-perks">
        {PERKS.map(([label, val]) => (
          <div className="hero-perk-card" key={label}>
            <div className="hero-perk-label">{label}</div>
            <div className="hero-perk-val">{val}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
