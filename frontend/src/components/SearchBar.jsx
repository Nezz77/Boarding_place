import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const TYPES = ['All Types', 'studio', 'shared', 'suite', 'ensuite', 'apartment'];

export default function SearchBar({ onSearch, initialValues = {} }) {
  const navigate = useNavigate();
  const [location, setLocation] = useState(initialValues.location || '');
  const [type, setType] = useState(initialValues.type || '');
  const [maxPrice, setMaxPrice] = useState(initialValues.maxPrice || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location) params.set('location', location);
    if (type && type !== 'All Types') params.set('type', type);
    if (maxPrice) params.set('maxPrice', maxPrice);
    onSearch ? onSearch({ location, type, maxPrice }) : navigate(`/?${params.toString()}`);
  };

  return (
    <form onSubmit={handleSubmit} style={{
      display: 'flex',
      alignItems: 'center',
      gap: '0',
      background: 'var(--glass-bg)',
      backdropFilter: 'var(--glass-blur)',
      WebkitBackdropFilter: 'var(--glass-blur)',
      borderRadius: 'var(--radius-full)',
      padding: '0.5rem',
      boxShadow: 'var(--shadow-ambient)',
      border: '1px solid var(--glass-border)',
      flexWrap: 'wrap',
    }} className="stack-on-mobile">
      {/* Location */}
      <div style={{
        flex: '1 1 180px', display: 'flex', alignItems: 'center', gap: '0.5rem',
        padding: '0.5rem 1.25rem',
      }} className="search-field-border">
        <span className="material-symbols-rounded" style={{ color: 'var(--primary)', fontSize: '18px' }}>location_on</span>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--outline)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '2px' }}>Location</p>
          <input
            type="text"
            value={location}
            onChange={e => setLocation(e.target.value)}
            placeholder="Campus area, district..."
            style={{
              width: '100%', border: 'none', outline: 'none', background: 'transparent',
              fontSize: '0.9rem', color: 'var(--on-surface)', fontFamily: 'var(--font-body)',
            }}
          />
        </div>
      </div>

      {/* Type */}
      <div style={{
        flex: '1 1 140px', display: 'flex', alignItems: 'center', gap: '0.5rem',
        padding: '0.5rem 1.25rem',
      }} className="search-field-border">
        <span className="material-symbols-rounded" style={{ color: 'var(--secondary)', fontSize: '18px' }}>home</span>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--outline)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '2px' }}>Type</p>
          <select
            value={type}
            onChange={e => setType(e.target.value)}
            style={{
              width: '100%', border: 'none', outline: 'none', background: 'transparent',
              fontSize: '0.9rem', color: type ? 'var(--on-surface)' : 'var(--outline)',
              fontFamily: 'var(--font-body)', cursor: 'pointer', appearance: 'none',
            }}>
            {TYPES.map(t => <option key={t} value={t === 'All Types' ? '' : t}>{t}</option>)}
          </select>
        </div>
      </div>

      {/* Price */}
      <div style={{
        flex: '1 1 140px', display: 'flex', alignItems: 'center', gap: '0.5rem',
        padding: '0.5rem 1.25rem',
      }}>
        <span className="material-symbols-rounded" style={{ color: 'var(--tertiary)', fontSize: '18px' }}>payments</span>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--outline)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '2px' }}>Max Price / mo</p>
          <input
            type="number"
            value={maxPrice}
            onChange={e => setMaxPrice(e.target.value)}
            placeholder="Any budget"
            min="0"
            style={{
              width: '100%', border: 'none', outline: 'none', background: 'transparent',
              fontSize: '0.9rem', color: 'var(--on-surface)', fontFamily: 'var(--font-body)',
            }}
          />
        </div>
      </div>

      {/* Search button */}
      <button type="submit" className="btn btn-primary" style={{ borderRadius: 'var(--radius-full)', flexShrink: 0, padding: '0.8rem 1.75rem' }}>
        <span className="material-symbols-rounded" style={{ fontSize: '18px' }}>search</span>
        Search
      </button>
    </form>
  );
}
