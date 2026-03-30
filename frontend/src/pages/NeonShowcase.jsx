import React, { useState } from 'react';
import '../styles/neon-void.css';

export default function NeonShowcase() {
  const [selectedChip, setSelectedChip] = useState('cyan');

  return (
    <div className="nv-void-theme" style={{ minHeight: '100vh', padding: '4rem 2rem', color: 'var(--nv-on-surface)' }}>
      
      {/* Hero Moment */}
      <div className="nv-asymmetric-header" style={{ marginBottom: '6rem' }}>
        <span style={{ fontSize: '0.8rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--nv-primary)' }}>
          Design Spec v1.0
        </span>
        <h1 className="nv-display-lg" style={{ marginTop: '1rem' }}>
          THE <br /> NEON VOID
        </h1>
        <p style={{ maxWidth: '500px', fontSize: '1.1rem', color: 'var(--nv-on-surface-variant)', marginTop: '1.5rem', lineHeight: 1.7 }}>
          A high-contrast, atmospheric design system built for the next generation of digital experience. Depth through light, not borders.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '3rem' }}>
        
        {/* Buttons Section */}
        <div className="nv-module">
          <h3 className="nv-headline" style={{ marginBottom: '2rem', fontSize: '1.5rem' }}>Core Components</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button className="nv-btn-primary">Connect System</button>
              <button className="nv-btn-ghost">System Logs</button>
            </div>
            
            <input type="text" className="nv-input" placeholder="Search the void..." />
            
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button 
                className={`nv-chip ${selectedChip === 'cyan' ? 'nv-chip-selected' : ''}`}
                onClick={() => setSelectedChip('cyan')}
              >
                Cyan Glow
              </button>
              <button 
                className={`nv-chip ${selectedChip === 'purple' ? 'nv-chip-selected' : ''}`}
                onClick={() => setSelectedChip('purple')}
              >
                Purple Pulse
              </button>
            </div>
          </div>
        </div>

        {/* Glassmorphism Section */}
        <div className="nv-card-glass" style={{ minHeight: '300px', position: 'relative', overflow: 'hidden' }}>
          <div style={{
            position: 'absolute', top: '-50px', right: '-50px',
            width: '200px', height: '200px', borderRadius: '50%',
            background: 'radial-gradient(circle, var(--nv-secondary) 0%, transparent 70%)',
            opacity: 0.3, filter: 'blur(40px)'
          }} />
          
          <h3 className="nv-headline" style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Cyber-Glass</h3>
          <p style={{ color: 'var(--nv-on-surface-variant)', lineHeight: 1.8 }}>
            Backdrop blur of 24px coupled with a 1px "Ghost Border". This creates a razor-sharp edge that separates the layer from the obsidian background without the use of heavy structural lines.
          </p>
          <div style={{ marginTop: '2.50rem', padding: '1rem', borderTop: 'var(--nv-ghost-border)', fontSize: '0.85rem', color: 'var(--nv-primary)' }}>
            STATUS: ACTIVE // ATMOSPHERIC STABLE
          </div>
        </div>

      </div>

      <div style={{ marginTop: '6rem', padding: '4rem', background: 'var(--nv-surface-low)', borderRadius: '24px', textAlign: 'center' }}>
        <h2 className="nv-headline" style={{ fontSize: '2rem', marginBottom: '1rem' }}>Tonal Layering</h2>
        <p style={{ maxWidth: '600px', margin: '0 auto', color: 'var(--nv-on-surface-variant)' }}>
          This section uses `surface-low` (#191c1f) to create a subtle lift from the background. No borders are needed when the tonal shifts provide all the hierarchy.
        </p>
      </div>

    </div>
  );
}
