import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ListingCard from '../components/ListingCard';
import BlobBackground from '../components/BlobBackground';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import CurrencyPrice from '../components/CurrencyPrice';

export default function Saved() {
  const { user } = useAuth();
  const navigate = useNavigate();
  // Seed from cache for instant paint; loading=true so fetch always runs and refreshes
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(true);
  const [compareList, setCompareList] = useState([]);
  const [showCompare, setShowCompare] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    fetchSaved();
  }, [user]);

  const fetchSaved = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/users/saved');
      setSaved(data);
    } catch (err) {
      console.error('[Saved] fetchSaved failed:', err?.response?.data || err?.message);
      toast.error('Could not load saved listings');
    } finally {
      setLoading(false);
    }
  };

  const handleUnsave = (id) => {
    setSaved(prev => prev.filter(l => l._id !== id));
    setCompareList(prev => prev.filter(i => i !== id));
  };

  const toggleCompare = (id) => {
    setCompareList(prev => {
      if (prev.includes(id)) return prev.filter(i => i !== id);
      if (prev.length >= 3) { toast.error('Compare up to 3 spaces'); return prev; }
      return [...prev, id];
    });
  };

  const compareListings = saved.filter(l => compareList.includes(l._id));

  const COMPARE_FIELDS = [
    { label: 'Price', key: 'price', format: (v, l) => <CurrencyPrice price={v} priceUnit={l.priceUnit} /> },
    { label: 'Type', key: 'type', format: v => v?.charAt(0).toUpperCase() + v?.slice(1) },
    { label: 'Location', key: 'location' },
    { label: 'Distance', key: 'distanceToCampus' },
    { label: 'Rating', key: 'rating', format: v => v ? `⭐ ${v.toFixed(1)}` : 'N/A' },
    { label: 'Availability', key: 'availability', format: v => v?.charAt(0).toUpperCase() + v?.slice(1) },
  ];

  if (!user) return null;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      {/* Page Header */}
      <section style={{
        background: 'linear-gradient(135deg, #1a0833 0%, #3d0d8f 60%, #6a1cf6 100%)',
        padding: '8rem 2rem 4rem',
        position: 'relative', overflow: 'hidden',
      }} className="responsive-section">
        <BlobBackground variant="hero" />
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <span className="label-md" style={{ color: 'rgba(172,142,255,0.8)', marginBottom: '0.75rem', display: 'block' }}>
            ✦ Your Collection
          </span>
          <h1 className="display-md" style={{ color: 'white', fontFamily: 'var(--font-headline)', marginBottom: '1rem' }}>
            My Saved Boardings
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.7)', maxWidth: '520px', lineHeight: 1.7, fontSize: '1rem', marginBottom: '2rem' }}>
            Review and manage the rooms you've shortlisted for the upcoming semester. Your dream sanctuary is just one application away.
          </p>
          {/* Stats row */}
          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
            <div style={{
              background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(12px)',
              borderRadius: 'var(--radius-lg)', padding: '1rem 1.5rem',
              border: '1px solid rgba(255,255,255,0.15)',
              display: 'flex', alignItems: 'center', gap: '0.75rem',
            }}>
              <span className="material-symbols-rounded icon-filled" style={{ color: '#ff88d3', fontSize: '24px' }}>favorite</span>
              <div>
                <p style={{ color: 'white', fontWeight: 800, fontSize: '1.5rem', fontFamily: 'var(--font-headline)' }}>{saved.length}</p>
                <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Saved Spaces</p>
              </div>
            </div>
            {saved.length > 1 && (
              <button onClick={() => setShowCompare(!showCompare)} style={{
                background: showCompare ? 'var(--surface-container-lowest)' : 'rgba(255,255,255,0.06)',
                color: showCompare ? 'var(--primary)' : 'white',
                border: showCompare ? '1px solid var(--primary)' : '1px solid rgba(255,255,255,0.1)',
                backdropFilter: 'blur(12px)',
                borderRadius: 'var(--radius-lg)', padding: '1rem 1.75rem',
                cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem',
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                transition: 'all 0.25s ease',
              }}>
                <span className="material-symbols-rounded" style={{ fontSize: '18px' }}>compare_arrows</span>
                {showCompare ? 'Hide Compare' : 'Compare Top 3'}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Compare Panel */}
      {showCompare && (
        <section style={{ background: 'var(--surface-container-low)', padding: '3rem 2rem' }}>
          <div className="container">
            <h2 className="title-lg" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span className="material-symbols-rounded icon-filled" style={{ color: 'var(--primary)' }}>compare_arrows</span>
              Side-by-Side Comparison
              <span style={{ fontSize: '0.8rem', color: 'var(--outline)', fontWeight: 400 }}>
                (select up to 3 below)
              </span>
            </h2>
            {compareList.length < 2 ? (
              <div style={{
                textAlign: 'center', padding: '3rem', background: 'var(--surface-container-low)',
                borderRadius: 'var(--radius-lg)', color: 'var(--on-surface-variant)',
                border: '1px solid var(--glass-border)',
              }}>
                <span className="material-symbols-rounded" style={{ fontSize: '48px', opacity: 0.3, display: 'block', marginBottom: '0.75rem' }}>touch_app</span>
                Select at least 2 spaces to compare by clicking their compare button below
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', background: 'var(--surface-container)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
                  <thead>
                    <tr style={{ background: 'var(--gradient-hero)' }}>
                      <th style={{ padding: '1rem 1.5rem', textAlign: 'left', color: 'rgba(255,255,255,0.7)', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', width: '140px' }}>Feature</th>
                      {compareListings.map(l => (
                        <th key={l._id} style={{ padding: '1rem 1.5rem', textAlign: 'center', color: 'white', fontFamily: 'var(--font-headline)', fontSize: '1rem' }}>{l.title}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {COMPARE_FIELDS.map((field, i) => (
                      <tr key={field.key} style={{ background: i % 2 === 0 ? 'var(--surface-container)' : 'var(--surface-container-low)' }}>
                        <td style={{ padding: '1rem 1.5rem', fontSize: '0.8rem', fontWeight: 700, color: 'var(--on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          {field.label}
                        </td>
                        {compareListings.map(l => (
                          <td key={l._id} style={{ padding: '1rem 1.5rem', textAlign: 'center', fontSize: '0.9rem', fontWeight: 500, color: 'var(--on-surface)' }}>
                            {field.format ? field.format(l[field.key], l) : (l[field.key] || '—')}
                          </td>
                        ))}
                      </tr>
                    ))}
                    <tr style={{ background: 'var(--surface-container-low)' }}>
                      <td style={{ padding: '1rem 1.5rem', fontSize: '0.8rem', fontWeight: 700, color: 'var(--on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Amenities</td>
                      {compareListings.map(l => (
                        <td key={l._id} style={{ padding: '1rem 1.5rem', textAlign: 'center' }}>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', justifyContent: 'center' }}>
                            {l.amenities?.slice(0, 4).map(a => (
                              <span key={a} className="chip" style={{ fontSize: '0.65rem', padding: '0.15rem 0.5rem', background: 'var(--surface-container-lowest)' }}>{a}</span>
                            ))}
                          </div>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Saved Grid */}
      <section className="section" style={{ position: 'relative', flex: 1 }}>
        <BlobBackground variant="subtle" />
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
              {[1,2,3,4].map(i => (
                <div key={i} style={{
                  height: '360px', borderRadius: 'var(--radius-lg)',
                  background: 'var(--surface-container)', animation: 'shimmer 1.5s infinite',
                  backgroundSize: '200% 100%',
                }} />
              ))}
              <style>{`@keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }`}</style>
            </div>
          ) : saved.length === 0 ? (
            <div style={{ background: 'var(--surface-container)', borderRadius: 'var(--radius-xl)', padding: '2rem', boxShadow: 'var(--shadow-ambient)', minHeight: '600px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{
                width: '80px', height: '80px', margin: '0 auto 1.5rem',
                background: 'var(--surface-container-lowest)',
                borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <span className="material-symbols-rounded" style={{ fontSize: '36px', color: 'var(--outline)' }}>favorite_border</span>
              </div>
              <h3 className="headline-sm" style={{ marginBottom: '0.75rem' }}>No saved spaces yet</h3>
              <p style={{ color: 'var(--on-surface-variant)', marginBottom: '2rem', maxWidth: '360px', margin: '0 auto 2rem' }}>
                Explore our curated listings and heart the spaces that resonate with your academic journey.
              </p>
              <a href="/" className="btn btn-primary">
                <span className="material-symbols-rounded" style={{ fontSize: '18px' }}>explore</span>
                Explore Spaces
              </a>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
              {saved.map(listing => (
                <div key={listing._id} style={{ position: 'relative' }}>
                  <ListingCard
                    listing={listing}
                    isSaved={true}
                    onSaveToggle={(id, wasSaved) => { if (!wasSaved) handleUnsave(id); }}
                    titleAction={showCompare ? (
                      <button onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleCompare(listing._id);
                      }} style={{
                        padding: '0.25rem 0.75rem',
                        background: compareList.includes(listing._id) ? 'var(--primary)' : 'transparent',
                        color: compareList.includes(listing._id) ? 'white' : 'var(--primary)',
                        border: '1px solid var(--primary)', borderRadius: 'var(--radius-full)',
                        fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        display: 'flex', alignItems: 'center', gap: '0.2rem',
                        whiteSpace: 'nowrap'
                      }}>
                        <span className="material-symbols-rounded" style={{ fontSize: '13px' }}>
                          {compareList.includes(listing._id) ? 'check_circle' : 'add_circle'}
                        </span>
                        {compareList.includes(listing._id) ? 'Selected' : 'Compare'}
                      </button>
                    ) : null}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
