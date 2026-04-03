import { useState, useEffect, useRef } from 'react';

export default function CustomSelect({ label, value, onChange, options, name, icon = 'expand_more', style = {} }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const selectedOption = options.find(opt => opt.value === value) || options[0];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="custom-select-container" ref={containerRef} style={{ position: 'relative', width: '100%', ...style }}>
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className="input-field"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          background: isOpen ? 'rgba(218, 221, 228, 0.6)' : 'rgba(218, 221, 228, 0.4)',
          borderColor: isOpen ? 'var(--primary)' : 'rgba(171, 173, 178, 0.15)',
          boxShadow: isOpen ? '0 0 0 3px rgba(139, 92, 246, 0.12)' : 'inset 0 2px 4px rgba(0, 0, 0, 0.05)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {selectedOption?.icon && (
            <span className="material-symbols-rounded" style={{ fontSize: '18px', color: 'var(--primary)' }}>
              {selectedOption.icon}
            </span>
          )}
          <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--on-surface)' }}>
            {selectedOption?.label}
          </span>
        </div>
        <span 
          className="material-symbols-rounded" 
          style={{ 
            fontSize: '20px', 
            color: 'var(--outline)',
            transform: isOpen ? 'rotate(180deg)' : 'none',
            transition: 'transform 0.3s ease'
          }}
        >
          {icon}
        </span>
      </div>

      {isOpen && (
        <div 
          className="glass-v3-3d"
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            left: 0,
            right: 0,
            zIndex: 100,
            padding: '0.5rem',
            maxHeight: '240px',
            overflowY: 'auto',
            border: '1px solid var(--glass-border)',
            boxShadow: 'var(--shadow-ambient)',
            animation: 'nav-dropdown-fade 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
          }}
        >
          {options.map((opt) => (
            <div
              key={opt.value}
              onClick={() => {
                onChange({ target: { name: name, value: opt.value } });
                setIsOpen(false);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-sm)',
                cursor: 'pointer',
                background: value === opt.value ? 'rgba(139, 92, 246, 0.1)' : 'transparent',
                color: value === opt.value ? 'var(--primary)' : 'var(--on-surface)',
                transition: 'all 0.2s ease',
                marginBottom: '2px'
              }}
              onMouseOver={(e) => {
                if (value !== opt.value) e.currentTarget.style.background = 'rgba(139, 92, 246, 0.05)';
              }}
              onMouseOut={(e) => {
                if (value !== opt.value) e.currentTarget.style.background = 'transparent';
              }}
            >
              {opt.icon && (
                <span className="material-symbols-rounded" style={{ fontSize: '18px' }}>
                  {opt.icon}
                </span>
              )}
              <span style={{ fontSize: '0.85rem', fontWeight: value === opt.value ? 700 : 500 }}>
                {opt.label}
              </span>
              {value === opt.value && (
                <span className="material-symbols-rounded" style={{ marginLeft: 'auto', fontSize: '16px' }}>check</span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
