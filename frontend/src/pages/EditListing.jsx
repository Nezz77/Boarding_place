import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BlobBackground from '../components/BlobBackground';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import CurrencyPrice from '../components/CurrencyPrice';

const AMENITY_OPTIONS = [
  'WiFi', 'Gym', 'Parking', 'Kitchen', 'Laundry', 'En-suite Bathroom',
  'Study Desk', 'Air Conditioning', 'Private Balcony', 'Rooftop Access',
  'Concierge', 'Cleaning Service', 'Smart TV', 'Swimming Pool',
  'Study Rooms', 'Bike Storage', 'Events Space',
];

const CARD_STYLE = {
  background: 'var(--surface-container)', borderRadius: 'var(--radius-xl)',
  padding: '2.5rem', boxShadow: 'var(--shadow-ambient)',
  border: '1px solid var(--glass-border)'
};

const Section = ({ number, title, icon, children }) => (
  <div style={{ ...CARD_STYLE, marginBottom: '2rem' }} className="responsive-section">
    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
      <div style={{
        width: '40px', height: '40px', background: 'var(--gradient-hero)',
        borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}>
        <span className="material-symbols-rounded icon-filled" style={{ color: 'white', fontSize: '20px' }}>{icon}</span>
      </div>
      <div>
        <p style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Step {number}</p>
        <h3 className="title-md">{title}</h3>
      </div>
    </div>
    {children}
  </div>
);

const Field = ({ label, required, children }) => (
  <div style={{ width: '100%' }}>
    <label className="input-label">{label}{required && <span style={{ color: 'var(--error)', marginLeft: '2px' }}>*</span>}</label>
    {children}
  </div>
);

export default function EditListing() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [amenities, setAmenities] = useState([]);
  const [previewImage, setPreviewImage] = useState(null);
  
  const [form, setForm] = useState({
    title: '', description: '', price: '', priceUnit: 'month', type: 'studio',
    location: '', address: '', lat: '', lng: '', distanceToCampus: '',
    communityDesc: '', availability: 'available',
    contactEmail: '', contactPhone: '',
  });

  useEffect(() => {
    if (!user || (user.role !== 'landlord' && user.role !== 'admin')) {
      navigate('/login');
      return;
    }
    fetchListing();
  }, [user, navigate, id]);

  const fetchListing = async () => {
    try {
      const { data } = await api.get(`/listings/${id}`);
      if (data.owner._id !== user._id) {
        toast.error('You do not have permission to edit this listing.');
        navigate('/manage-listings');
        return;
      }
      setForm({
        title: data.title || '',
        description: data.description || '',
        price: data.price || '',
        priceUnit: data.priceUnit || 'month',
        type: data.type || 'studio',
        location: data.location || '',
        address: data.address || '',
        lat: data.lat || '',
        lng: data.lng || '',
        distanceToCampus: data.distanceToCampus || '',
        communityDesc: data.communityDesc || '',
        availability: data.availability || 'available',
        contactEmail: data.contactEmail || '',
        contactPhone: data.contactPhone || '',
      });
      setAmenities(data.amenities || []);
      if (data.images && data.images.length > 0) {
        setPreviewImage(data.images[0]);
      }
    } catch (err) {
      toast.error('Failed to load listing details');
      navigate('/manage-listings');
    } finally {
      setFetching(false);
    }
  };

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  const toggleAmenity = (a) => setAmenities(prev => prev.includes(a) ? prev.filter(x => x !== a) : [...prev, a]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.price || !form.location) { toast.error('Fill in all required fields'); return; }

    setLoading(true);
    try {
      const payload = { ...form, amenities };
      await api.put(`/listings/${id}`, payload);
      toast.success('🏠 Listing updated successfully!');
      navigate('/manage-listings');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update listing');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading...</div>;
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      <section style={{
        background: 'linear-gradient(135deg, #1a0833 0%, #3d0d8f 60%, #6a1cf6 100%)',
        padding: '10rem 2rem 5rem', position: 'relative', overflow: 'hidden',
      }}>
        <BlobBackground variant="hero" />
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <span className="label-md" style={{ color: 'rgba(172,142,255,0.8)', marginBottom: '0.75rem', display: 'block' }}>✦ Edit Property</span>
          <h1 className="display-md" style={{ color: 'white', fontFamily: 'var(--font-headline)', marginBottom: '1rem' }}>
            Update Your Space
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.7)', maxWidth: '520px', lineHeight: 1.7, fontSize: '1rem' }}>
            Keep your property information accurate. Update pricing, descriptions, and amenities here.
          </p>
        </div>
      </section>

      <section className="section" style={{ position: 'relative' }}>
        <BlobBackground variant="subtle" />
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '2rem', alignItems: 'start' }} className="stack-on-mobile">
              <div>
                <Section number="1" title="Core Information" icon="info">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <Field label="Property Title" required>
                      <input name="title" value={form.title} onChange={handleChange} className="input-field" required />
                    </Field>
                    <Field label="Description" required>
                      <textarea name="description" value={form.description} onChange={handleChange} className="input-field" rows={4} required />
                    </Field>
                    <div className="grid-2-stack">
                      <Field label="Monthly Price (USD)" required>
                        <input name="price" value={form.price} onChange={handleChange} type="number" min="0" className="input-field" required />
                      </Field>
                      <Field label="Price Unit">
                        <select name="priceUnit" value={form.priceUnit} onChange={handleChange} className="input-field">
                          <option value="month">Per Month</option>
                          <option value="semester">Per Semester</option>
                          <option value="year">Per Year</option>
                        </select>
                      </Field>
                    </div>
                    <div className="grid-2-stack">
                      <Field label="Room Type" required>
                        <select name="type" value={form.type} onChange={handleChange} className="input-field">
                          {['studio','shared','suite','ensuite','apartment'].map(t => (
                            <option key={t} value={t} style={{ textTransform: 'capitalize' }}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Availability">
                        <select name="availability" value={form.availability} onChange={handleChange} className="input-field">
                          <option value="available">Available</option>
                          <option value="limited">Limited Spots</option>
                          <option value="full">Full</option>
                        </select>
                      </Field>
                    </div>
                    <div className="grid-2-stack">
                      <Field label="Contact Email">
                        <input name="contactEmail" value={form.contactEmail} onChange={handleChange} type="email" className="input-field" placeholder="Optional public contact email" />
                      </Field>
                      <Field label="Contact Phone">
                        <input name="contactPhone" value={form.contactPhone} onChange={handleChange} className="input-field" placeholder="Optional public phone number" />
                      </Field>
                    </div>
                    <Field label="Community Description">
                      <textarea name="communityDesc" value={form.communityDesc} onChange={handleChange} className="input-field" rows={3} />
                    </Field>
                    <div>
                      <label className="input-label">Amenities</label>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                        {AMENITY_OPTIONS.map(a => (
                          <button key={a} type="button" onClick={() => toggleAmenity(a)} style={{
                            padding: '0.35rem 0.9rem', borderRadius: 'var(--radius-full)',
                            fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer',
                            background: amenities.includes(a) ? 'var(--primary)' : 'var(--surface-container)',
                            color: amenities.includes(a) ? 'white' : 'var(--on-surface-variant)',
                            border: 'none', transition: 'all 0.2s ease',
                          }}>
                            {amenities.includes(a) ? '✓ ' : ''}{a}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </Section>

                <Section number="2" title="Geographical Context" icon="location_on">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <Field label="Location / Area Name" required>
                      <input name="location" value={form.location} onChange={handleChange} className="input-field" required />
                    </Field>
                    <Field label="Full Address">
                      <input name="address" value={form.address} onChange={handleChange} className="input-field" />
                    </Field>
                    <div className="grid-2-stack">
                      <Field label="Latitude">
                        <input name="lat" value={form.lat} onChange={handleChange} type="number" step="any" className="input-field" />
                      </Field>
                      <Field label="Longitude">
                        <input name="lng" value={form.lng} onChange={handleChange} type="number" step="any" className="input-field" />
                      </Field>
                    </div>
                    <Field label="Distance to Campus">
                      <input name="distanceToCampus" value={form.distanceToCampus} onChange={handleChange} className="input-field" />
                    </Field>
                  </div>
                </Section>
              </div>

              <div style={{ position: 'sticky', top: '90px' }} className="detail-sidebar">
                <div style={{ background: 'var(--surface-container-low)', borderRadius: 'var(--radius-xl)', padding: '1.75rem', boxShadow: 'var(--shadow-ambient)', marginBottom: '1.5rem', border: '1px solid var(--glass-border)' }}>
                  <h4 className="title-sm" style={{ marginBottom: '1.25rem', color: 'var(--on-surface-variant)' }}>Preview Update</h4>
                  <div style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', marginBottom: '1rem', background: 'var(--surface-container)', height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {previewImage ? (
                      <img src={previewImage} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <span className="material-symbols-rounded" style={{ fontSize: '36px', color: 'var(--outline)' }}>image</span>
                    )}
                  </div>
                  <p style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--on-surface)', marginBottom: '0.3rem' }}>
                    {form.title || 'Your listing title'}
                  </p>
                  {form.location && <p style={{ fontSize: '0.8rem', color: 'var(--outline)', marginBottom: '0.5rem' }}>📍 {form.location}</p>}
                  {form.price && (
                    <CurrencyPrice 
                      price={Number(form.price)} 
                      priceUnit={form.priceUnit} 
                      style={{ fontFamily: 'var(--font-headline)', fontWeight: 800, color: 'var(--primary)', fontSize: '1.2rem' }} 
                    />
                  )}
                </div>

                <button type="submit" disabled={loading} className="btn btn-primary"
                  style={{ width: '100%', justifyContent: 'center', padding: '1.1rem', fontSize: '1rem', opacity: loading ? 0.7 : 1 }}>
                  {loading ? (
                    <>
                      <span className="material-symbols-rounded" style={{ animation: 'spin 1s linear infinite', fontSize: '18px' }}>progress_activity</span>
                      Saving Updates...
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-rounded" style={{ fontSize: '18px' }}>save</span>
                      Save Changes
                    </>
                  )}
                </button>
                <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
              </div>
            </div>
          </form>
        </div>
      </section>
      <Footer />
    </div>
  );
}
