import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BlobBackground from '../components/BlobBackground';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import CurrencyPrice from '../components/CurrencyPrice';
import MapPicker from '../components/MapPicker';
import CustomSelect from '../components/CustomSelect';
import PremiumInput from '../components/PremiumInput';
import { EXCHANGE_RATES, convertToUSD, getCurrencySymbol } from '../utils/currency';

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
  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  
  const [form, setForm] = useState({
    title: '', description: '', price: '', priceUnit: 'month', type: 'studio',
    location: '', address: '', lat: '', lng: '', distanceToCampus: '',
    communityDesc: '', availability: 'available',
    contactEmail: '', contactPhone: '',
  });

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'image/*': [] },
    maxSize: 10 * 1024 * 1024,
    onDrop: acceptedFiles => {
      const previews = acceptedFiles.map(f => Object.assign(f, { preview: URL.createObjectURL(f) }));
      setNewImages(prev => [...prev, ...previews].slice(0, 5));
    },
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
      const ownerId = typeof data.owner === 'object' ? data.owner._id : data.owner;
      if (ownerId !== user._id) {
        toast.error('You do not have permission to edit this listing.');
        navigate('/manage-listings');
        return;
      }
      setForm({
        title: data.title || '',
        description: data.description || '',
        price: data.price ? (data.price * (EXCHANGE_RATES[user?.preferredCurrency || 'USD'] || 1)).toFixed(0) : '',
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
      setExistingImages(data.images || []);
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
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'price') return;
        formData.append(k, v);
      });

      const priceInUSD = convertToUSD(Number(form.price), user?.preferredCurrency || 'USD');
      formData.append('price', priceInUSD);
      formData.append('amenities', JSON.stringify(amenities));
      formData.append('keepImages', JSON.stringify(existingImages));
      
      newImages.forEach(file => {
        formData.append('images', file);
      });

      await api.put(`/listings/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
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
                    <PremiumInput 
                      label="Property Title" 
                      name="title" 
                      value={form.title} 
                      onChange={handleChange}
                      required 
                      icon="title"
                    />
                    <PremiumInput 
                      label="Description" 
                      name="description" 
                      value={form.description} 
                      onChange={handleChange}
                      required 
                      rows={4}
                      icon="description"
                    />
                    <div className="grid-2-stack" style={{ gap: '1.25rem' }}>
                      <PremiumInput 
                        label={`Monthly Price (${user?.preferredCurrency || 'USD'} - ${getCurrencySymbol(user?.preferredCurrency || 'USD')})`}
                        name="price" 
                        value={form.price} 
                        onChange={handleChange} 
                        type="number" 
                        required 
                        icon="payments"
                        helperText="Base price is stored in USD ($). Your input will be converted automatically."
                      />
                      <Field label="Price Unit">
                        <CustomSelect 
                          name="priceUnit" 
                          value={form.priceUnit} 
                          onChange={handleChange}
                          options={[
                            { value: 'month', label: 'Per Month', icon: 'calendar_month' },
                            { value: 'semester', label: 'Per Semester', icon: 'school' },
                            { value: 'year', label: 'Per Year', icon: 'event_busy' }
                          ]}
                        />
                      </Field>
                    </div>
                    <div className="grid-2-stack">
                      <Field label="Room Type" required>
                        <CustomSelect 
                          name="type" 
                          value={form.type} 
                          onChange={handleChange}
                          options={[
                            { value: 'studio', label: 'Studio', icon: 'home' },
                            { value: 'shared', label: 'Shared Room', icon: 'group' },
                            { value: 'suite', label: 'Suite', icon: 'hotel' },
                            { value: 'ensuite', label: 'Ensuite', icon: 'bathtub' },
                            { value: 'apartment', label: 'Apartment', icon: 'apartment' }
                          ]}
                        />
                      </Field>
                      <Field label="Availability">
                        <CustomSelect 
                          name="availability" 
                          value={form.availability} 
                          onChange={handleChange}
                          options={[
                            { value: 'available', label: 'Available', icon: 'check_circle' },
                            { value: 'limited', label: 'Limited Spots', icon: 'error' },
                            { value: 'full', label: 'Full', icon: 'cancel' }
                          ]}
                        />
                      </Field>
                    </div>
                    <div className="grid-2-stack" style={{ gap: '1.25rem' }}>
                      <PremiumInput 
                        label="Contact Email" 
                        name="contactEmail" 
                        value={form.contactEmail} 
                        onChange={handleChange} 
                        type="email" 
                        placeholder="Optional public contact email" 
                        icon="mail"
                      />
                      <PremiumInput 
                        label="Contact Phone" 
                        name="contactPhone" 
                        value={form.contactPhone} 
                        onChange={handleChange} 
                        placeholder="Optional public phone number" 
                        icon="call"
                      />
                    </div>
                    <PremiumInput 
                      label="Community Description" 
                      name="communityDesc" 
                      value={form.communityDesc} 
                      onChange={handleChange} 
                      rows={3} 
                      icon="groups"
                    />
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

                <Section number="3" title="Visual Identity" icon="photo_library">
                  {/* Existing Images */}
                  {existingImages.length > 0 && (
                    <div style={{ marginBottom: '1.5rem' }}>
                      <label className="input-label" style={{ marginBottom: '0.75rem', display: 'block' }}>Current Photos</label>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '0.75rem' }}>
                        {existingImages.map((img, i) => (
                          <div key={i} style={{ position: 'relative', borderRadius: 'var(--radius-md)', overflow: 'hidden', aspectRatio: '1', border: '1px solid var(--glass-border)' }}>
                            <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            <button onClick={() => setExistingImages(prev => prev.filter((_, j) => j !== i))} type="button"
                              style={{
                                position: 'absolute', top: '0.3rem', right: '0.3rem',
                                background: 'rgba(239, 68, 68, 0.8)', border: 'none', borderRadius: '50%',
                                width: '22px', height: '22px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'white', boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                              }}>
                              <span className="material-symbols-rounded" style={{ fontSize: '14px' }}>close</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Dropzone for New Images */}
                  <div {...getRootProps()} style={{
                    border: `2px dashed ${isDragActive ? 'var(--primary)' : 'rgba(171,173,178,0.3)'}`,
                    borderRadius: 'var(--radius-lg)', padding: '2.5rem 1.5rem',
                    textAlign: 'center', cursor: 'pointer',
                    background: isDragActive ? 'rgba(106,28,246,0.05)' : 'var(--surface-container-low)',
                    transition: 'all 0.25s ease', marginBottom: '1rem',
                  }}>
                    <input {...getInputProps()} />
                    <span className="material-symbols-rounded" style={{ fontSize: '40px', color: isDragActive ? 'var(--primary)' : 'var(--outline)', display: 'block', marginBottom: '0.5rem' }}>add_a_photo</span>
                    <p style={{ fontWeight: 600, color: isDragActive ? 'var(--primary)' : 'var(--on-surface)', fontSize: '0.9rem' }}>
                      {isDragActive ? 'Drop to upload...' : 'Add more photos'}
                    </p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--outline)', marginTop: '0.2rem' }}>Up to 10MB each</p>
                  </div>

                  {/* New Image Previews */}
                  {newImages.length > 0 && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '0.75rem' }}>
                      {newImages.map((img, i) => (
                        <div key={i} style={{ position: 'relative', borderRadius: 'var(--radius-md)', overflow: 'hidden', aspectRatio: '1', border: '1.5px dashed var(--primary)' }}>
                          <img src={img.preview} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          <button onClick={() => setNewImages(prev => prev.filter((_, j) => j !== i))} type="button"
                            style={{
                              position: 'absolute', top: '0.3rem', right: '0.3rem',
                              background: 'rgba(0,0,0,0.6)', border: 'none', borderRadius: '50%',
                              width: '22px', height: '22px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                              color: 'white'
                            }}>
                            <span className="material-symbols-rounded" style={{ fontSize: '14px' }}>close</span>
                          </button>
                          <span style={{ position: 'absolute', bottom: '0.2rem', left: '0.2rem', background: 'var(--primary)', color: 'white', fontSize: '0.6rem', padding: '1px 4px', borderRadius: '4px', fontWeight: 700 }}>NEW</span>
                        </div>
                      ))}
                    </div>
                  )}
                </Section>
              </div>

              <div style={{ position: 'sticky', top: '90px' }} className="detail-sidebar">
                <div style={{ background: 'var(--surface-container-low)', borderRadius: 'var(--radius-xl)', padding: '1.75rem', boxShadow: 'var(--shadow-ambient)', marginBottom: '1.5rem', border: '1px solid var(--glass-border)' }}>
                  <h4 className="title-sm" style={{ marginBottom: '1.25rem', color: 'var(--on-surface-variant)' }}>Preview Update</h4>
                  <div style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', marginBottom: '1rem', background: 'var(--surface-container)', height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {existingImages[0] || newImages[0] ? (
                      <img src={existingImages[0] || newImages[0]?.preview} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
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
                      price={convertToUSD(Number(form.price), user?.preferredCurrency || 'USD')} 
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
