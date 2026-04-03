import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SearchBar from '../components/SearchBar';
import ListingCard from '../components/ListingCard';
import BlobBackground from '../components/BlobBackground';
import { useAuth } from '../context/AuthContext';

const STAT_ITEMS = [
  { icon: 'home_work', value: '500+', label: 'Premium Spaces' },
  { icon: 'school', value: '12K+', label: 'Happy Students' },
  { icon: 'location_city', value: '30+', label: 'Campus Districts' },
  { icon: 'verified', value: '98%', label: 'Satisfaction Rate' },
];

const FILTER_TYPES = ['All', 'studio', 'shared', 'suite', 'ensuite', 'apartment'];

export default function Home() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [listings, setListings] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('All');
  const [savedIds, setSavedIds] = useState(new Set(user?.savedListings?.map(l => l._id || l) || []));

  const fetchFeatured = async () => {
    try {
      const { data } = await api.get('/listings/featured');
      setFeatured(data);
    } catch (_) {}
  };

  const fetchListings = useCallback(async (params = {}) => {
    // Only show loading skeletons if we don't have any listings yet
    if (listings.length === 0) setLoading(true);
    
    try {
      const query = new URLSearchParams();
      if (params.location) query.set('location', params.location);
      if (params.type && params.type !== 'All') query.set('type', params.type);
      if (params.maxPrice) query.set('maxPrice', params.maxPrice);
      if (filterType !== 'All' && !params.type) query.set('type', filterType);
      const { data } = await api.get(`/listings?${query.toString()}`);
      if (data?.listings) setListings(data.listings);
    } catch (err) {
      console.error('[Home] fetchListings failed:', err?.response?.data || err?.message);
    } finally {
      setLoading(false);
    }
  }, [filterType, listings.length]);

  useEffect(() => { fetchFeatured(); }, []);
  useEffect(() => {
    const loc = searchParams.get('location');
    const type = searchParams.get('type');
    const price = searchParams.get('maxPrice');
    fetchListings({ location: loc, type: type || filterType, maxPrice: price });
  }, [filterType, searchParams]);

  const handleSearch = ({ location, type, maxPrice }) => {
    const p = {};
    if (location) p.location = location;
    if (type) p.type = type;
    if (maxPrice) p.maxPrice = maxPrice;
    setSearchParams(p);
  };

  const handleSaveToggle = (id, saved) => {
    setSavedIds(prev => {
      const next = new Set(prev);
      saved ? next.add(id) : next.delete(id);
      return next;
    });
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      {/* ── Hero ──────────────────────────────────────────────── */}
      <section style={{
        position: 'relative', overflow: 'hidden',
        background: 'linear-gradient(135deg, #1a0833 0%, #3d0d8f 40%, #6a1cf6 100%)',
        minHeight: '88vh', display: 'flex', flexDirection: 'column',
        justifyContent: 'center', alignItems: 'center',
        padding: '9rem 1.5rem 6rem',
      }} className="section">
        <BlobBackground variant="hero" />
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', maxWidth: '780px', margin: '0 auto' }}>
          <span className="chip fade-up" style={{
            background: 'rgba(172,142,255,0.2)', color: '#d4b8ff',
            border: '1px solid rgba(172,142,255,0.3)', marginBottom: '1.5rem', display: 'inline-flex',
          }}>
            <span className="material-symbols-rounded icon-filled" style={{ fontSize: '14px' }}>star</span>
            Premium Student Boarding Platform
          </span>
          <h1 className="display-lg fade-up fade-up-delay-1" style={{
            color: 'white', marginBottom: '1.5rem', fontFamily: 'var(--font-headline)',
          }}>
            Find Your Space in<br />
            <span style={{
              background: 'linear-gradient(135deg, #ac8eff, #80deff)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>The Nebula.</span>
          </h1>
          <p className="body-lg fade-up fade-up-delay-2" style={{
            color: 'rgba(255,255,255,0.75)', maxWidth: '560px', margin: '0 auto 3rem',
          }}>
            Premium student boarding curated for high-performance minds. Elevate your university experience with spaces that inspire.
          </p>

          {/* Search Bar */}
          <div className="fade-up fade-up-delay-3" style={{ maxWidth: '700px', margin: '0 auto' }}>
            <SearchBar onSearch={handleSearch} />
          </div>

          {/* Quick stats */}
          <div style={{
            display: 'flex', justifyContent: 'center', gap: '1.5rem', marginTop: '3.5rem',
            flexWrap: 'wrap',
          }}>
            {STAT_ITEMS.map(({ icon, value, label }) => (
              <div key={label} style={{ textAlign: 'center' }}>
                <p style={{ color: 'white', fontFamily: 'var(--font-headline)', fontWeight: 800, fontSize: '1.6rem' }}>{value}</p>
                <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Wave bottom */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0 }}>
          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" style={{ display: 'block' }}>
            <path d="M0 60L1440 60L1440 20C1200 60 960 0 720 20C480 40 240 0 0 20Z" fill="var(--background)" />
          </svg>
        </div>
      </section>

      {/* ── All Listings (Explore Boarding) ────────────────────── */}
      <section id="all-listings" className="section surface-shift" style={{ position: 'relative' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }} className="stack-on-mobile">
            <div>
              <span className="label-md" style={{ color: 'var(--secondary)', marginBottom: '0.5rem', display: 'block' }}>✦ All Available Spaces</span>
              <h2 className="headline-lg" style={{ fontFamily: 'var(--font-headline)' }}>Explore Boarding</h2>
            </div>
            <p style={{ color: 'var(--on-surface-variant)', fontSize: '0.875rem' }}>{listings.length} spaces found</p>
          </div>

          {/* Filter chips */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2.5rem', flexWrap: 'wrap' }}>
            {FILTER_TYPES.map(t => (
              <button key={t} onClick={() => setFilterType(t)} className="chip"
                style={{
                  cursor: 'pointer', transition: 'all 0.2s ease',
                  background: filterType === t ? 'rgba(209, 250, 229, 0.8)' : 'rgba(209, 250, 229, 0.3)',
                  color: filterType === t ? '#065f46' : 'var(--on-surface-variant)',
                  padding: '0.4rem 1rem', fontSize: '0.82rem', textTransform: 'capitalize',
                  border: filterType === t ? '1px solid rgba(6, 95, 70, 0.3)' : '1px solid transparent',
                }}>
                {t}
              </button>
            ))}
          </div>

          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
              {[1,2,3,4,5,6].map(i => (
                <div key={i} style={{
                  height: '360px', borderRadius: 'var(--radius-lg)',
                  background: 'linear-gradient(90deg, var(--surface-container) 25%, var(--surface-container-high) 50%, var(--surface-container) 75%)',
                  backgroundSize: '200% 100%',
                  animation: 'shimmer 1.5s infinite',
                }} />
              ))}
              <style>{`@keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }`}</style>
            </div>
          ) : listings.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '5rem 2rem', color: 'var(--on-surface-variant)' }}>
              <span className="material-symbols-rounded" style={{ fontSize: '64px', opacity: 0.3, display: 'block', marginBottom: '1rem' }}>search_off</span>
              <h3 className="headline-sm" style={{ marginBottom: '0.5rem' }}>No spaces found</h3>
              <p>Try adjusting your search or filters.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
              {listings.map(listing => (
                <ListingCard
                  key={listing._id}
                  listing={listing}
                  isSaved={savedIds.has(listing._id)}
                  onSaveToggle={handleSaveToggle}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Featured Spaces ────────────────────────────────────── */}
      {featured.length > 0 && (
        <section className="section" style={{ position: 'relative', overflow: 'hidden' }}>
          <BlobBackground variant="subtle" />
          <div className="container" style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem', flexWrap: 'wrap', gap: '1rem' }} className="stack-on-mobile">
              <div>
                <span className="label-md" style={{ color: 'var(--primary)', marginBottom: '0.5rem', display: 'block' }}>✦ Curated for You</span>
                <h2 className="headline-lg" style={{ fontFamily: 'var(--font-headline)' }}>Featured Boarding Spaces</h2>
              </div>
              <a href="#all-listings" className="btn btn-secondary" style={{ color: 'var(--primary)' }}>
                View All <span className="material-symbols-rounded" style={{ fontSize: '16px' }}>arrow_forward</span>
              </a>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
              {featured.map(listing => (
                <ListingCard
                  key={listing._id}
                  listing={listing}
                  isSaved={savedIds.has(listing._id)}
                  onSaveToggle={handleSaveToggle}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CTA Banner ────────────────────────────────────────── */}
      <section style={{
        background: 'var(--gradient-hero)', padding: '6rem 2rem',
        position: 'relative', overflow: 'hidden', textAlign: 'center',
      }}>
        <BlobBackground variant="hero" />
        <div style={{ position: 'relative', zIndex: 1, maxWidth: '600px', margin: '0 auto' }}>
          <h2 className="headline-lg" style={{ color: 'white', fontFamily: 'var(--font-headline)', marginBottom: '1rem' }}>
            Ready to find your academic sanctuary?
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.75)', marginBottom: '2.5rem', fontSize: '1rem', lineHeight: 1.7 }}>
            Join thousands of students who found their perfect living arrangement through the TempHome platform.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="#all-listings" style={{
              padding: '1rem 2.5rem', background: 'var(--surface-container)', color: 'var(--primary)',
              border: '1px solid var(--primary)',
              borderRadius: 'var(--radius-full)', fontWeight: 700, fontSize: '0.95rem',
              display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
              boxShadow: 'var(--shadow-ambient)',
            }}>
              <span className="material-symbols-rounded" style={{ fontSize: '18px' }}>explore</span>
              Explore Spaces
            </a>
            <a href="/add-listing" style={{
              padding: '1rem 2.5rem', background: 'var(--glass-bg)', color: 'var(--primary)',
              borderRadius: 'var(--radius-full)', fontWeight: 700, fontSize: '0.95rem',
              display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
              border: '1px solid var(--glass-border)', backdropFilter: 'var(--glass-blur)',
            }}>
              <span className="material-symbols-rounded" style={{ fontSize: '18px', color: 'var(--primary)' }}>add_home</span>
              List Your Space
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
