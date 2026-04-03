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
      justifyContent: 'center',
      gap: '0',
      background: 'rgba(255, 255, 255, 0.05)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderRadius: 'var(--radius-full)',
      padding: '0.6rem',
      boxShadow: '0 20px 50px rgba(0,0,0,0.3), inset 0 1px 1px rgba(255,255,255,0.1)',
      border: '1px solid rgba(255,255,255,0.12)',
      flexWrap: 'wrap',
      transition: 'all 0.3s ease',
      width: '100%',
    }} className="stack-on-mobile search-bar-container">
      {/* Location */}
      <div style={{
        flex: '1 1 200px', display: 'flex', alignItems: 'center', gap: '0.75rem',
        padding: '0.5rem 1.5rem',
        borderRight: '1px solid rgba(255,255,255,0.1)',
      }} className="search-field-border">
        <div style={{
          width: '32px', height: '32px', borderRadius: '10px',
          background: 'rgba(106,28,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <span className="material-symbols-rounded" style={{ color: 'var(--primary)', fontSize: '18px' }}>location_on</span>
        </div>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: '0.6rem', fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '2px' }}>Location</p>
          <input
            type="text"
            value={location}
            onChange={e => setLocation(e.target.value)}
            placeholder="Where are you going?"
            style={{
              width: '100%', border: 'none', outline: 'none', background: 'transparent',
              fontSize: '0.95rem', color: 'white', fontFamily: 'var(--font-body)',
              fontWeight: 500,
            }}
          />
        </div>
      </div>

      {/* Type */}
      <div style={{
        flex: '1 1 160px', display: 'flex', alignItems: 'center', gap: '0.75rem',
        padding: '0.5rem 1.5rem',
        borderRight: '1px solid rgba(255,255,255,0.1)',
      }} className="search-field-border">
        <div style={{
          width: '32px', height: '32px', borderRadius: '10px',
          background: 'rgba(0,184,212,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <span className="material-symbols-rounded" style={{ color: '#00e5ff', fontSize: '18px' }}>home</span>
        </div>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: '0.6rem', fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '2px' }}>Property Type</p>
          <select
            value={type}
            onChange={e => setType(e.target.value)}
            style={{
              width: '100%', border: 'none', outline: 'none', background: 'transparent',
              fontSize: '0.95rem', color: type ? 'white' : 'rgba(255,255,255,0.4)',
              fontFamily: 'var(--font-body)', cursor: 'pointer', appearance: 'none',
              fontWeight: 500,
            }}>
            {TYPES.map(t => <option key={t} value={t === 'All Types' ? '' : t} style={{ background: '#1c0833', color: 'white' }}>{t}</option>)}
          </select>
        </div>
      </div>

      {/* Price */}
      <div style={{
        flex: '1 1 160px', display: 'flex', alignItems: 'center', gap: '0.75rem',
        padding: '0.5rem 1.5rem',
      }}>
        <div style={{
          width: '32px', height: '32px', borderRadius: '10px',
          background: 'rgba(255,171,0,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <span className="material-symbols-rounded" style={{ color: '#ffab00', fontSize: '18px' }}>payments</span>
        </div>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: '0.6rem', fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '2px' }}>Max Budget</p>
          <input
            type="number"
            value={maxPrice}
            onChange={e => setMaxPrice(e.target.value)}
            placeholder="Any price"
            min="0"
            style={{
              width: '100%', border: 'none', outline: 'none', background: 'transparent',
              fontSize: '0.95rem', color: 'white', fontFamily: 'var(--font-body)',
              fontWeight: 500,
            }}
          />
        </div>
      </div>

      {/* Search button */}
      <button
        type="submit"
        style={{
          background: 'linear-gradient(135deg, #6a1cf6 0%, #d946ef 100%)',
          color: 'white',
          border: '1px solid rgba(255, 255, 255, 0.4)',
          borderRadius: 'var(--radius-full)',
          flexShrink: 0,
          padding: '0 2.5rem',
          height: '56px',
          margin: '2px',
          fontSize: '1rem',
          fontWeight: 800,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.8rem',
          cursor: 'pointer',
          boxShadow: '0 12px 30px rgba(106, 28, 246, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.5)',
          transition: 'all 0.4s cubic-bezier(0.2, 1, 0.3, 1)',
          textShadow: '0 1px 2px rgba(0,0,0,0.2)',
          whiteSpace: 'nowrap'
        }}
        onMouseOver={e => {
          e.currentTarget.style.transform = 'translateY(-2px) scale(1.02)';
          e.currentTarget.style.boxShadow = '0 20px 45px rgba(106, 28, 246, 0.6), inset 0 1px 1px rgba(255, 255, 255, 0.6)';
          e.currentTarget.style.filter = 'brightness(1.15)';
        }}
        onMouseOut={e => {
          e.currentTarget.style.transform = 'translateY(0) scale(1)';
          e.currentTarget.style.boxShadow = '0 12px 30px rgba(106, 28, 246, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.5)';
          e.currentTarget.style.filter = 'none';
        }}
      >
        <span className="material-symbols-rounded" style={{ fontSize: '24px', fontWeight: 800 }}>search</span>
        <span style={{ letterSpacing: '0.01em' }}>Find Space</span>
      </button>
    </form>
  );
}
