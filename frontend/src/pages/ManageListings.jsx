import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ListingCard from '../components/ListingCard';
import BlobBackground from '../components/BlobBackground';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import ConfirmModal from '../components/ConfirmModal';

export default function ManageListings() {
  const { user } = useAuth();
  const navigate = useNavigate();
  // Using getCached for an instant paint of the user's own listings
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showConfirm, setShowConfirm] = useState(false);
  const [listingToDelete, setListingToDelete] = useState(null);

  useEffect(() => {
    if (!user || (user.role !== 'landlord' && user.role !== 'admin')) {
      navigate('/login');
      return;
    }
    fetchListings();
  }, [user, navigate]);

  const fetchListings = async () => {
    // Only show loading state if we have no listings cached
    if (listings.length === 0) setLoading(true);
    try {
      const { data } = await api.get('/listings/mine');
      if (Array.isArray(data)) {
        setListings(data);
      } else {
        console.error('Data from /api/listings/mine is not an array:', data);
        setListings([]);
      }
    } catch (err) {
      console.error('[ManageHub] fetchListings failed:', err?.response?.data || err?.message);
      const serverMsg = err?.response?.data?.message || err?.message || 'Unknown error';
      if (err?.response?.status === 401) {
        toast.error('Session expired. Please log in again.');
      } else if (err?.response?.status === 503) {
        toast.error('Database connection offline. Retrying...');
      } else {
        toast.error(`Could not load listings: ${serverMsg}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (id) => {
    setListingToDelete(id);
    setShowConfirm(true);
  };

  const confirmDelete = async () => {
    if (!listingToDelete) return;
    try {
      await api.delete(`/listings/${listingToDelete}`);
      setListings(prev => prev.filter(l => l._id !== listingToDelete));
      toast.success('Listing deleted successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete listing');
    } finally {
      setListingToDelete(null);
    }
  };

  if (!user || (user.role !== 'landlord' && user.role !== 'admin')) return null;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <section style={{
        background: 'linear-gradient(135deg, #1a0833 0%, #3d0d8f 60%, #6a1cf6 100%)',
        padding: '8rem 2rem 4rem', position: 'relative', overflow: 'hidden',
      }} className="responsive-section">
        <BlobBackground variant="hero" />
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <span className="label-md" style={{ color: 'rgba(172,142,255,0.8)', marginBottom: '0.75rem', display: 'block' }}>
            ✦ Landlord Hub
          </span>
          <h1 className="display-md" style={{ color: 'white', fontFamily: 'var(--font-headline)', marginBottom: '1rem' }}>
            Manage Your Properties
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.7)', maxWidth: '520px', lineHeight: 1.7, fontSize: '1rem', marginBottom: '2rem' }}>
            Track, update, and remove your listed boarding places to ensure students have the most accurate information.
          </p>
        </div>
      </section>

      <section className="section" style={{ position: 'relative', flex: 1 }}>
        <BlobBackground variant="subtle" />
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
              {[1,2,3].map(i => (
                <div key={i} style={{
                  height: '360px', borderRadius: 'var(--radius-lg)', background: 'var(--surface-container)', animation: 'shimmer 1.5s infinite', backgroundSize: '200% 100%',
                }} />
              ))}
              <style>{`@keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }`}</style>
            </div>
          ) : listings.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '6rem 2rem', background: 'var(--surface-container)', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-ambient)', border: '1px solid var(--glass-border)' }}>
              <div style={{ width: '80px', height: '80px', margin: '0 auto 1.5rem', background: 'var(--surface-container)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="material-symbols-rounded" style={{ fontSize: '36px', color: 'var(--outline)' }}>house</span>
              </div>
              <h3 className="headline-sm" style={{ marginBottom: '0.75rem' }}>No properties listed</h3>
              <p style={{ color: 'var(--on-surface-variant)', marginBottom: '2rem', maxWidth: '360px', margin: '0 auto 2rem' }}>
                You haven't added any listings yet. Start providing great spaces to students!
              </p>
              <Link to="/add-listing" className="btn btn-primary">
                <span className="material-symbols-rounded" style={{ fontSize: '18px' }}>add</span>
                List Space
              </Link>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
              {listings.map(listing => (
                <div key={listing._id}>
                  <ListingCard 
                    listing={listing} 
                    isSaved={false} 
                    onSaveToggle={() => {}} 
                    hideSaveButton={true} 
                    titleAction={
                      (listing.owner === user._id || listing.owner?._id === user._id) && (
                        <div style={{
                          display: 'flex', gap: '0.6rem', alignItems: 'center'
                        }}>
                          <Link to={`/edit-listing/${listing._id}`} style={{
                            width: '36px', height: '36px', borderRadius: '50%', 
                            background: 'rgba(34, 197, 94, 0.25)',
                            backdropFilter: 'blur(12px)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: '#22c55e', transition: 'all 0.2s', textDecoration: 'none', 
                            border: '1px solid rgba(34, 197, 94, 0.4)',
                            boxShadow: '0 4px 12px rgba(34, 197, 94, 0.15)'
                          }} title="Edit Listing">
                            <span className="material-symbols-rounded" style={{ fontSize: '20px' }}>edit</span>
                          </Link>
                          <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleDeleteClick(listing._id); }} 
                            style={{
                              width: '36px', height: '36px', borderRadius: '50%', 
                              background: 'rgba(239, 68, 68, 0.2)',
                              backdropFilter: 'blur(12px)',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.3)', cursor: 'pointer',
                              transition: 'all 0.2s',
                              boxShadow: '0 4px 12px rgba(239, 68, 68, 0.15)'
                            }} title="Delete Listing">
                            <span className="material-symbols-rounded" style={{ fontSize: '18px' }}>delete</span>
                          </button>
                        </div>
                      )
                    }
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <ConfirmModal 
        show={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={confirmDelete}
        title="Delete Property?"
        message="Are you sure you want to permanently delete this listing? This action cannot be undone and all associated data will be lost."
        confirmText="Permanently Delete"
        cancelText="Keep Listing"
        isDestructive={true}
      />
      <Footer />
    </div>
  );
}
