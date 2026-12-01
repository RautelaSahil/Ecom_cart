import { Minus, Plus } from 'lucide-react';

export default function QtyStepper({ value, min = 0, max, disabled, onChange, compact = false, label }) {
  const h = compact ? 32 : 36;
  const w = compact ? 28 : 32;
  const iconSize = compact ? 12 : 14;

  return (
    <div className="qty-stepper" style={{ height: h }} aria-label={label}>
      <button
        type="button"
        className="qty-btn"
        style={{ width: w }}
        disabled={disabled || value <= min}
        onClick={() => onChange(value - 1)}
        aria-label="Decrease quantity"
      >
        <Minus size={iconSize} />
      </button>
      <span className="qty-value mono" style={{ fontSize: compact ? 12 : 13 }}>
        {value}
      </span>
      <button
        type="button"
        className="qty-btn"
        style={{ width: w }}
        disabled={disabled || (max !== undefined && value >= max)}
        onClick={() => onChange(value + 1)}
        aria-label="Increase quantity"
      >
        <Plus size={iconSize} />
      </button>
    </div>
  );
}
