import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BlobBackground from '../components/BlobBackground';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import CurrencyPrice from '../components/CurrencyPrice';
import PremiumInput from '../components/PremiumInput';

const AMENITY_ICONS = {
  'WiFi': 'wifi', 'High-Speed WiFi': 'wifi', 'Gym': 'fitness_center', 'Gym Access': 'fitness_center',
  'Parking': 'local_parking', 'Kitchen': 'kitchen', 'Laundry': 'local_laundry_service',
  'En-suite Bathroom': 'bathroom', 'Study Desk': 'desk', 'Air Conditioning': 'ac_unit',
  'Balcony': 'balcony', 'Private Balcony': 'balcony', 'Rooftop Access': 'deck',
  'Concierge': 'concierge', 'Cleaning Service': 'cleaning_services', 'Smart TV': 'tv',
  'Swimming Pool': 'pool', 'Spa Access': 'spa', 'Study Rooms': 'menu_book',
};

export default function ListingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [activeImg, setActiveImg] = useState(0);
  const [applying, setApplying] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applyForm, setApplyForm] = useState({ visitDate: '', visitTime: '', message: '' });
  const [submittingApply, setSubmittingApply] = useState(false);
  const useDefaultMap = localStorage.getItem('map_default_ui') === 'true';

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Please log in');
    setSubmittingReview(true);
    try {
      const { data } = await api.post(`/listings/${id}/reviews`, reviewForm);
      toast.success(data.message);
      setListing(prev => ({
        ...prev,
        reviews: [...(prev.reviews || []), data.review],
        rating: data.rating,
        reviewCount: data.reviewCount
      }));
      setReviewForm({ rating: 5, comment: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    } finally {
      setSubmittingReview(false);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get(`/listings/${id}`);
        setListing(data);
        if (user?.savedListings) {
          setSaved(user.savedListings.some(sid => (sid._id || sid) === data._id));
        }
      } catch (err) {
        console.error('[ListingDetail] fetch failed:', err?.response?.data || err?.message);
        toast.error('Listing not found');
        navigate('/');
      } finally {
        setLoading(false);
      }
    })();
  }, [id, user, navigate]);

  const handleSave = async () => {
    if (!user) { toast.error('Sign in to save'); navigate('/login'); return; }
    try {
      const { data } = await api.post(`/users/save/${listing._id}`);
      setSaved(data.saved);
      toast.success(data.saved ? '❤️ Saved!' : 'Removed from saved');
    } catch (_) { toast.error('Could not save'); }
  };

  const handleApply = () => {
    if (!user) { toast.error('Sign in to apply'); navigate('/login'); return; }
    setShowApplyModal(true);
  };

  const submitApplication = async (e) => {
    e.preventDefault();
    setSubmittingApply(true);
    try {
      await api.post('/applications', {
        listingId: id,
        ...applyForm
      });
      toast.success('🎉 Visit request sent! The landlord will reply via Chat.');
      setShowApplyModal(false);
      setApplyForm({ visitDate: '', visitTime: '', message: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send request');
    } finally {
      setSubmittingApply(false);
    }
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '8rem 2rem' }}>
        <div style={{ textAlign: 'center' }}>
          <span className="material-symbols-rounded" style={{ fontSize: '48px', color: 'var(--primary)', display: 'block', marginBottom: '1rem', animation: 'spin 1s linear infinite' }}>progress_activity</span>
          <p style={{ color: 'var(--on-surface-variant)' }}>Loading sanctuary...</p>
          <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
        </div>
      </div>
      <Footer />
    </div>
  );

  if (!listing) return null;

  const images = listing.images?.length ? listing.images : ['https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=1200&q=80'];
  const availInfo = { available: { cls: 'chip-available', label: 'Available Now' }, limited: { cls: 'chip-limited', label: 'Limited Spots' }, full: { cls: 'chip-full', label: 'Fully Booked' } }[listing.availability];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      {/* Hero Image Gallery */}
      <section style={{ paddingTop: '72px', position: 'relative', background: '#0d0d0d' }}>
        <div style={{ position: 'relative', height: 'min(65vh, 400px)', overflow: 'hidden' }} className="hero-gallery">
          <img src={images[activeImg]} alt={listing.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.85, transition: 'opacity 0.3s ease' }} />
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to top, rgba(13,13,13,0.7) 0%, transparent 50%)',
          }} />
          {/* Back button */}
          <button onClick={() => navigate(-1)} style={{
            position: 'absolute', top: '1.5rem', left: '1.5rem',
            background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.2)', borderRadius: 'var(--radius-full)',
            padding: '0.5rem 1rem', color: 'white', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.875rem', fontWeight: 500,
          }}>
            <span className="material-symbols-rounded" style={{ fontSize: '16px' }}>arrow_back</span>
            Back
          </button>
          {/* Actions */}
          <div style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', display: 'flex', gap: '0.5rem' }}>
            <button onClick={handleSave} style={{
              background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255,255,255,0.2)', borderRadius: 'var(--radius-full)',
              padding: '0.5rem', color: 'white', cursor: 'pointer', width: '40px', height: '40px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span className={`material-symbols-rounded ${saved ? 'icon-filled' : ''}`} style={{ fontSize: '20px', color: saved ? '#ff6dce' : 'white' }}>favorite</span>
            </button>
          </div>
          {/* Title overlay */}
          <div style={{ position: 'absolute', bottom: '2rem', left: '2rem', right: '2rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
              <span className={`chip ${availInfo.cls}`}>{availInfo.label}</span>
              <span className="chip chip-primary" style={{ textTransform: 'capitalize' }}>{listing.type}</span>
            </div>
            <h1 className="headline-lg" style={{ color: 'white', fontFamily: 'var(--font-headline)' }}>{listing.title}</h1>
            <p style={{ color: 'rgba(255,255,255,0.7)', marginTop: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span className="material-symbols-rounded" style={{ fontSize: '16px' }}>location_on</span>
              {listing.location} {listing.distanceToCampus && `· ${listing.distanceToCampus} from campus`}
            </p>
          </div>
        </div>

        {/* Thumbnail strip */}
        {images.length > 1 && (
          <div style={{
            display: 'flex', gap: '0.5rem', padding: '1rem 2rem',
            background: '#0d0d0d', overflowX: 'auto',
          }}>
            {images.map((img, i) => (
              <button key={i} onClick={() => setActiveImg(i)} style={{
                width: '80px', height: '56px', borderRadius: 'var(--radius-sm)', overflow: 'hidden', flexShrink: 0,
                border: `2px solid ${activeImg === i ? 'var(--primary)' : 'transparent'}`,
                padding: 0, cursor: 'pointer', transition: 'border-color 0.2s',
              }}>
                <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Main Content */}
      <section className="section" style={{ position: 'relative' }}>
        <BlobBackground variant="subtle" />
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '3rem', alignItems: 'start' }} className="stack-on-mobile">
            {/* Left */}
            <div>
              {/* Description */}
              <div style={{ marginBottom: '3rem' }}>
                <h2 className="headline-sm" style={{ fontFamily: 'var(--font-headline)', marginBottom: '1.25rem' }}>About This Space</h2>
                <p className="body-lg" style={{ color: 'var(--on-surface-variant)', lineHeight: 1.8 }}>{listing.description}</p>
              </div>

              {/* Amenities */}
              {listing.amenities?.length > 0 && (
                <div style={{ marginBottom: '3rem' }}>
                  <h2 className="headline-sm" style={{ fontFamily: 'var(--font-headline)', marginBottom: '1.5rem' }}>Amenities</h2>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem' }}>
                    {listing.amenities.map(a => (
                      <div key={a} style={{
                        display: 'flex', alignItems: 'center', gap: '0.75rem',
                        padding: '0.85rem 1.25rem',
                        background: 'var(--surface-container-low)', borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--glass-border)',
                        boxShadow: 'var(--shadow-ambient)',
                      }}>
                        <span className="material-symbols-rounded icon-filled" style={{ color: 'var(--primary)', fontSize: '20px' }}>
                          {AMENITY_ICONS[a] || 'check_circle'}
                        </span>
                        <span style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--on-surface)' }}>{a}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Community */}
              {listing.communityDesc && (
                <div style={{ marginBottom: '3rem' }}>
                  <h2 className="headline-sm" style={{ fontFamily: 'var(--font-headline)', marginBottom: '1.25rem' }}>Community</h2>
                  <div style={{
                    background: 'var(--surface-container)', borderRadius: 'var(--radius-xl)', padding: '2rem',
                    boxShadow: 'var(--shadow-ambient)', borderLeft: '4px solid var(--primary)',
                  }}>
                    <p className="body-lg" style={{ color: 'var(--on-surface-variant)', lineHeight: 1.8 }}>{listing.communityDesc}</p>
                  </div>
                </div>
              )}

              {/* Map placeholder */}
              {listing.lat && listing.lng && (
                <div style={{ marginBottom: '3rem' }}>
                  <h2 className="headline-sm" style={{ fontFamily: 'var(--font-headline)', marginBottom: '1.25rem' }}>Location</h2>
                  <div style={{
                    height: '350px', borderRadius: 'var(--radius-xl)',
                    border: '1px solid var(--glass-border)',
                    boxShadow: 'var(--shadow-ambient)',
                    position: 'relative', overflow: 'hidden', zIndex: 1
                  }}>
                    <MapContainer
                      center={[listing.lat, listing.lng]}
                      zoom={15}
                      style={{ height: '100%', width: '100%' }}
                      zoomControl={false}
                    >
                      <TileLayer
                        url={useDefaultMap 
                          ? "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                          : "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                        }
                        attribution={useDefaultMap
                          ? '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                          : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                        }
                      />
                      <Marker 
                        position={[listing.lat, listing.lng]}
                        icon={L.divIcon({
                          className: 'property-marker',
                          html: `<div style="background-color: var(--primary); width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 15px var(--primary);"></div>`,
                          iconSize: [20, 20],
                          iconAnchor: [10, 10]
                        })}
                      >
                        <Popup>
                          <div style={{ padding: '0.2rem', textAlign: 'center' }}>
                            <strong style={{ fontSize: '0.85rem' }}>{listing.title}</strong>
                            <p style={{ fontSize: '0.75rem', margin: '4px 0 0' }}>{listing.location}</p>
                          </div>
                        </Popup>
                      </Marker>
                    </MapContainer>
                    
                    {/* Maps Button Overlay */}
                    <div style={{ position: 'absolute', bottom: '1rem', right: '1rem', zIndex: 1000 }}>
                      <a href={`https://maps.google.com/?q=${listing.lat},${listing.lng}`}
                        target="_blank" rel="noreferrer"
                        className="btn btn-primary btn-sm" style={{ boxShadow: 'var(--shadow-ambient)', backdropFilter: 'blur(8px)', background: 'rgba(124, 58, 237, 0.9)' }}>
                        <span className="material-symbols-rounded" style={{ fontSize: '14px' }}>open_in_new</span>
                        Google Maps
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {/* Reviews Section */}
              <div id="reviews" style={{ marginBottom: '3rem' }}>
                <h2 className="headline-sm" style={{ fontFamily: 'var(--font-headline)', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  Student Reviews
                  <span style={{ fontSize: '1rem', background: 'rgba(106, 28, 246, 0.1)', color: 'var(--primary)', padding: '0.3rem 0.8rem', borderRadius: 'var(--radius-full)' }}>
                    {listing.reviewCount} Reviews
                  </span>
                </h2>

                {user?.role === 'student' && !(listing.reviews || []).find(r => r.user === user._id) ? (
                  <div style={{ background: 'var(--surface-container)', borderRadius: 'var(--radius-xl)', padding: '1.5rem', boxShadow: 'var(--shadow-ambient)', marginBottom: '2rem' }}>
                    <h4 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Rate your experience</h4>
                    <form onSubmit={handleReviewSubmit}>
                      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                        {[1, 2, 3, 4, 5].map(star => (
                          <button type="button" key={star} onClick={() => setReviewForm(p => ({ ...p, rating: star }))}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                            <span className={`material-symbols-rounded ${reviewForm.rating >= star ? 'icon-filled' : ''}`}
                              style={{ fontSize: '28px', color: reviewForm.rating >= star ? '#f59e0b' : 'var(--outline)', transition: 'color 0.2s' }}>star</span>
                          </button>
                        ))}
                      </div>
                      <textarea
                        value={reviewForm.comment}
                        onChange={e => setReviewForm(p => ({ ...p, comment: e.target.value }))}
                        placeholder="Share details of your own experience at this place..."
                        className="input-field"
                        style={{ minHeight: '100px', resize: 'vertical', marginBottom: '1rem', width: '100%' }}
                        required
                      />
                      <button type="submit" disabled={submittingReview} className="btn btn-primary btn-sm">
                        {submittingReview ? 'Posting...' : 'Post Review'}
                      </button>
                    </form>
                  </div>
                ) : user?.role === 'landlord' ? (
                  <div style={{ padding: '1rem', background: 'var(--surface-container)', borderRadius: 'var(--radius-md)', marginBottom: '2rem', textAlign: 'center', color: 'var(--on-surface-variant)' }}>
                    Landlords cannot place reviews on properties.
                  </div>
                ) : user?.role === 'student' ? (
                  <div style={{ padding: '1rem', background: 'rgba(16, 185, 129, 0.1)', color: '#059669', borderRadius: 'var(--radius-md)', marginBottom: '2rem', textAlign: 'center', fontWeight: 500 }}>
                    <span className="material-symbols-rounded icon-filled" style={{ fontSize: '18px', verticalAlign: 'middle', marginRight: '5px' }}>check_circle</span>
                    You have securely reviewed this property.
                  </div>
                ) : (
                  <div style={{ padding: '1rem', background: 'var(--surface-container)', borderRadius: 'var(--radius-md)', marginBottom: '2rem', textAlign: 'center', color: 'var(--on-surface-variant)' }}>
                    Log in as a student to leave a review.
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {(listing.reviews || []).length === 0 ? (
                    <p style={{ color: 'var(--outline)', fontStyle: 'italic' }}>No reviews yet. Be the first to share your experience!</p>
                  ) : (
                    (listing.reviews || []).slice().reverse().map(review => (
                      <div key={review._id} style={{ paddingBottom: '1.5rem', borderBottom: '1px solid var(--surface-container)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div style={{ width: '32px', height: '32px', background: 'var(--gradient-hero)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 600 }}>
                              {review.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{review.name}</p>
                              <p style={{ fontSize: '0.75rem', color: 'var(--outline)' }}>{new Date(review.createdAt).toLocaleDateString()}</p>
                            </div>
                          </div>
                          <div style={{ display: 'flex' }}>
                            {[...Array(5)].map((_, i) => (
                              <span key={i} className={`material-symbols-rounded ${i < review.rating ? 'icon-filled' : ''}`} style={{ fontSize: '16px', color: i < review.rating ? '#f59e0b' : 'var(--surface-container-high)' }}>star</span>
                            ))}
                          </div>
                        </div>
                        <p style={{ color: 'var(--on-surface)', lineHeight: 1.6, fontSize: '0.95rem', marginTop: '0.5rem' }}>
                          {review.comment}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Sticky Sidebar */}
            <div style={{ position: 'sticky', top: '90px' }} className="detail-sidebar">
              <div style={{
                background: 'var(--surface-container)', borderRadius: 'var(--radius-xl)', padding: '2rem',
                border: '1px solid var(--glass-border)',
                boxShadow: 'var(--shadow-ambient)',
              }}>
                <div style={{ marginBottom: '1.5rem' }}>
                  <CurrencyPrice 
                    price={listing.price} 
                    priceUnit={listing.priceUnit} 
                    style={{ fontFamily: 'var(--font-headline)', fontWeight: 800, fontSize: '2rem', color: 'var(--primary)' }} 
                  />
                </div>

                {/* Rating Breakdown */}
                <div style={{ marginBottom: '1.5rem', padding: '1.25rem', background: 'var(--surface-container-low)', borderRadius: 'var(--radius-lg)' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.75rem', marginBottom: '1rem' }}>
                    <span style={{ fontSize: '2.5rem', fontWeight: 800, lineHeight: 1, color: 'var(--on-surface)' }}>{listing.rating > 0 ? listing.rating.toFixed(1) : '0.0'}</span>
                    <div style={{ display: 'flex', flexDirection: 'column', paddingBottom: '0.2rem' }}>
                      <span className="stars" style={{ color: '#f59e0b', fontSize: '1.1rem' }}>{'★'.repeat(Math.round(listing.rating || 0))}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--outline)', fontWeight: 500 }}>{listing.reviewCount} total reviews</span>
                    </div>
                  </div>

                  {/* Progress bars */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    {[5, 4, 3, 2, 1].map(stars => {
                      const count = (listing.reviews || []).filter(r => r.rating === stars).length;
                      const percent = listing.reviewCount > 0 ? (count / listing.reviewCount) * 100 : 0;
                      return (
                        <div key={stars} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem' }}>
                          <span style={{ width: '12px', color: 'var(--on-surface-variant)', fontWeight: 600 }}>{stars}</span>
                          <span className="material-symbols-rounded icon-filled" style={{ fontSize: '12px', color: '#f59e0b' }}>star</span>
                          <div style={{ flex: 1, height: '6px', background: 'var(--surface-container-high)', borderRadius: '3px', overflow: 'hidden' }}>
                            <div style={{ width: `${percent}%`, height: '100%', background: '#f59e0b', borderRadius: '3px', transition: 'width 0.5s ease-out' }} />
                          </div>
                          <span style={{ width: '24px', textAlign: 'right', color: 'var(--outline)', fontWeight: 500 }}>{count}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Quick info */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem' }}>
                  {[
                    { icon: 'home', label: 'Type', value: listing.type?.charAt(0).toUpperCase() + listing.type?.slice(1) },
                    { icon: 'location_on', label: 'Area', value: listing.location },
                    listing.distanceToCampus && { icon: 'directions_walk', label: 'Campus', value: listing.distanceToCampus },
                    { icon: 'schedule', label: 'Status', value: listing.availability?.charAt(0).toUpperCase() + listing.availability?.slice(1) },
                  ].filter(Boolean).map(({ icon, label, value }) => (
                    <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--on-surface-variant)' }}>
                        <span className="material-symbols-rounded" style={{ fontSize: '16px' }}>{icon}</span>
                        {label}
                      </span>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--on-surface)' }}>{value}</span>
                    </div>
                  ))}
                </div>

                <button onClick={handleApply} disabled={applying || listing.availability === 'full'}
                  className="btn btn-primary" style={{
                    width: '100%', justifyContent: 'center', padding: '1rem',
                    opacity: listing.availability === 'full' ? 0.5 : 1,
                    marginBottom: '0.75rem',
                  }}>
                  {applying ? (
                    <>
                      <span className="material-symbols-rounded" style={{ animation: 'spin 1s linear infinite', fontSize: '18px' }}>progress_activity</span>
                      Submitting...
                    </>
                  ) : listing.availability === 'full' ? 'Fully Booked' : (
                    <>
                      <span className="material-symbols-rounded" style={{ fontSize: '18px' }}>send</span>
                      Apply Now
                    </>
                  )}
                </button>

                <button onClick={handleSave} className="btn btn-secondary" style={{
                  width: '100%', justifyContent: 'center', padding: '0.85rem',
                  color: saved ? '#e11d48' : 'var(--primary)',
                  background: saved ? 'rgba(225,29,72,0.06)' : undefined,
                }}>
                  <span className={`material-symbols-rounded ${saved ? 'icon-filled' : ''}`} style={{ fontSize: '18px' }}>favorite</span>
                  {saved ? 'Saved' : 'Save to Collection'}
                </button>

                {/* Owner */}
                {listing.owner && (
                  <div style={{
                    marginTop: '1.5rem', paddingTop: '1.5rem',
                    borderTop: '1px solid var(--surface-container)',
                    display: 'flex', alignItems: 'center', gap: '0.75rem',
                  }}>
                    <div style={{
                      width: '40px', height: '40px', borderRadius: '50%',
                      background: 'var(--gradient-hero)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: 'white', fontWeight: 700, fontSize: '1rem',
                    }}>
                      {listing.owner.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--on-surface)' }}>{listing.owner.name}</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--outline)' }}>Listing Host</p>
                    </div>
                  </div>
                )}

                {/* Contact Info */}
                {(listing.contactEmail || listing.contactPhone) && (
                  <div style={{
                    marginTop: '1.5rem', paddingTop: '1.5rem',
                    borderTop: '1px solid var(--surface-container)',
                  }}>
                    <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--on-surface-variant)', marginBottom: '0.75rem' }}>Direct Contact</h4>
                    {listing.contactPhone && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <span className="material-symbols-rounded" style={{ fontSize: '16px', color: 'var(--primary)' }}>call</span>
                        <a href={`tel:${listing.contactPhone}`} style={{ fontSize: '0.85rem', color: 'var(--on-surface)', textDecoration: 'none', fontWeight: 500 }}>{listing.contactPhone}</a>
                      </div>
                    )}
                    {listing.contactEmail && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span className="material-symbols-rounded" style={{ fontSize: '16px', color: 'var(--primary)' }}>mail</span>
                        <a href={`mailto:${listing.contactEmail}`} style={{ fontSize: '0.85rem', color: 'var(--on-surface)', textDecoration: 'none', fontWeight: 500 }}>{listing.contactEmail}</a>
                      </div>
                    )}
                  </div>
                )}

                <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visit Request Modal */}
      {showApplyModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 2000,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '1rem', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
          animation: 'fade-in 0.2s ease-out'
        }}>
          <div className="glass-v3-3d" style={{
            width: '100%', maxWidth: '500px', padding: '2rem',
            position: 'relative', overflow: 'hidden',
            border: '1px solid var(--glass-border)',
            borderRadius: 'var(--radius-xl)'
          }}>
            <button 
              onClick={() => setShowApplyModal(false)}
              style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--outline)' }}
            >
              <span className="material-symbols-rounded">close</span>
            </button>

            <h2 className="headline-sm" style={{ marginBottom: '1.5rem', fontFamily: 'var(--font-headline)', color: 'var(--on-surface)' }}>Request a Visit</h2>
            
            <form onSubmit={submitApplication} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="grid-2-stack" style={{ gap: '1rem' }}>
                <PremiumInput 
                  label="Visit Date" 
                  name="visitDate" 
                  type="date" 
                  required 
                  value={applyForm.visitDate} 
                  onChange={e => setApplyForm({...applyForm, visitDate: e.target.value})} 
                  icon="calendar_today"
                />
                <PremiumInput 
                  label="Preferred Time" 
                  name="visitTime" 
                  type="time" 
                  required 
                  value={applyForm.visitTime} 
                  onChange={e => setApplyForm({...applyForm, visitTime: e.target.value})} 
                  icon="schedule"
                />
              </div>

              <PremiumInput 
                label="Introduction & Message" 
                name="message" 
                rows={4} 
                required 
                placeholder="Hi! I'm interested in this place because..." 
                value={applyForm.message} 
                onChange={e => setApplyForm({...applyForm, message: e.target.value})} 
                icon="chat"
              />

              <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem' }}>
                <button type="button" onClick={() => setShowApplyModal(false)} className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>
                  Cancel
                </button>
                <button type="submit" disabled={submittingApply} className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                  {submittingApply ? 'Sending...' : 'Send Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <style>{`
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
      `}</style>
      <Footer />
    </div>
  );
}
