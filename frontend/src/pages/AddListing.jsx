import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BlobBackground from '../components/BlobBackground';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import CurrencyPrice from '../components/CurrencyPrice';
import { convertToUSD, getCurrencySymbol } from '../utils/currency';
import MapPicker from '../components/MapPicker';
import CustomSelect from '../components/CustomSelect';
import PremiumInput from '../components/PremiumInput';

const AMENITY_OPTIONS = [
  'WiFi', 'Gym', 'Parking', 'Kitchen', 'Laundry', 'En-suite Bathroom',
  'Study Desk', 'Air Conditioning', 'Private Balcony', 'Rooftop Access',
  'Concierge', 'Cleaning Service', 'Smart TV', 'Swimming Pool',
  'Study Rooms', 'Bike Storage', 'Events Space',
];

const Section = ({ number, title, icon, children }) => (
  <div className="glass-v3-3d responsive-section" style={{
    marginBottom: '2.5rem',
    background: 'var(--surface-container-low)',
    padding: '2.5rem',
  }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
      <div style={{
        width: '48px', height: '48px', background: 'var(--gradient-hero)',
        borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
        boxShadow: '0 8px 16px rgba(124, 58, 237, 0.25)'
      }}>
        <span className="material-symbols-rounded icon-filled" style={{ color: 'white', fontSize: '24px' }}>{icon}</span>
      </div>
      <div>
        <p style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.2rem' }}>Step {number}</p>
        <h3 className="title-md" style={{ fontFamily: 'var(--font-headline)', color: 'var(--on-surface)' }}>{title}</h3>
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

export default function AddListing() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState([]);
  const [amenities, setAmenities] = useState([]);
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
      setImages(prev => [...prev, ...previews].slice(0, 5));
    },
  });

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  const toggleAmenity = (a) => setAmenities(prev => prev.includes(a) ? prev.filter(x => x !== a) : [...prev, a]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user || (user.role !== 'landlord' && user.role !== 'admin')) { toast.error('Only landlords and admins can list spaces'); return; }
    if (!form.title || !form.price || !form.location) { toast.error('Fill in all required fields'); return; }

    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'price') return;
        if (v !== undefined && v !== null && v !== '') {
          formData.append(k, v);
        }
      });
      const priceInUSD = convertToUSD(Number(form.price), user?.preferredCurrency || 'USD');
      formData.append('price', priceInUSD);
      
      formData.append('amenities', JSON.stringify(amenities));
      images.forEach(f => formData.append('images', f));

      await api.post('/listings', formData, { 
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000 // Give uploads 60 seconds to finish
      });
      toast.success('🏠 Listing published successfully!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to publish listing');
    } finally {
      setLoading(false);
    }
  };

  if (!user || (user.role !== 'landlord' && user.role !== 'admin')) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '1.5rem', padding: '8rem 2rem 4rem' }}>
          <div style={{
            width: '80px', height: '80px', background: 'var(--surface-container)',
            borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <span className="material-symbols-rounded" style={{ fontSize: '36px', color: 'var(--outline)' }}>lock</span>
          </div>
          <h2 className="headline-sm">Landlords Only</h2>
          <p style={{ color: 'var(--on-surface-variant)', textAlign: 'center', maxWidth: '320px' }}>
            {!user ? 'Sign in as a landlord to list your space.' : 'This page is only accessible to landlord or admin accounts.'}
          </p>
          <a href={!user ? '/login' : '/'} className="btn btn-primary">{!user ? 'Sign In' : 'Back to Home'}</a>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      <section style={{
        background: 'linear-gradient(135deg, #050505 0%, #1a0833 40%, #3d0d8f 100%)',
        padding: '5rem 4rem', position: 'relative', overflow: 'hidden',
        borderBottom: '1px solid rgba(139, 92, 246, 0.2)'
      }} className="hide-on-mobile">
        <BlobBackground variant="hero" />
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <span className="label-md" style={{ color: 'var(--primary)', fontWeight: 800, marginBottom: '1rem', display: 'block', letterSpacing: '0.1em' }}>✦ Landlord Portal</span>
          <h1 className="display-md" style={{ color: 'white', fontFamily: 'var(--font-headline)', marginBottom: '1.5rem', fontWeight: 800 }}>List Your Sanctuary</h1>
          <p style={{ color: 'rgba(255,255,255,0.6)', maxWidth: '580px', lineHeight: 1.8, fontSize: '1.05rem' }}>
            Elevate the student experience. Provide high-fidelity details to help the next generation find their home in the Neon Void.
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
                  <PremiumInput 
                    label="Property Title" 
                    name="title" 
                    value={form.title} 
                    onChange={handleChange}
                    placeholder="e.g. Ethereal Heights — Premium Studio" 
                    required 
                    icon="title"
                  />
                  <PremiumInput 
                    label="Description" 
                    name="description" 
                    value={form.description} 
                    onChange={handleChange}
                    placeholder="Describe the vibe, community, and what makes this space unique..." 
                    required 
                    rows={4}
                    icon="description"
                  />
                  <div className="grid-2-stack">
                    <PremiumInput 
                      label={`Monthly Price (${user?.preferredCurrency || 'USD'} - ${getCurrencySymbol(user?.preferredCurrency || 'USD')})`}
                      name="price" 
                      value={form.price} 
                      onChange={handleChange}
                      type="number" 
                      placeholder={`e.g. ${user?.preferredCurrency === 'LKR' ? '300000' : '950'}`} 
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
                      placeholder="Optional contact email" 
                      icon="mail"
                    />
                    <PremiumInput 
                      label="Contact Phone" 
                      name="contactPhone" 
                      value={form.contactPhone} 
                      onChange={handleChange} 
                      placeholder="Optional phone number" 
                      icon="call"
                    />
                  </div>
                  <PremiumInput 
                    label="Community Description" 
                    name="communityDesc" 
                    value={form.communityDesc} 
                    onChange={handleChange}
                    placeholder="Tell students about the community atmosphere..." 
                    rows={3}
                    icon="groups"
                  />
                  <div>
                    <label className="input-label">Amenities</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
                      {AMENITY_OPTIONS.map(a => (
                        <button key={a} type="button" onClick={() => toggleAmenity(a)} style={{
                           padding: '0.5rem 1.1rem',
                           borderRadius: 'var(--radius-full)',
                           fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer',
                           background: amenities.includes(a) ? 'var(--primary)' : 'var(--surface-container-high)',
                           color: amenities.includes(a) ? 'white' : 'var(--on-surface-variant)',
                           border: '1px solid var(--glass-border)', transition: 'all 0.3s ease',
                           boxShadow: amenities.includes(a) ? '0 0 15px rgba(124, 58, 237, 0.4)' : 'none'
                         }}>
                           {amenities.includes(a) ? '✦ ' : ''}{a}
                         </button>
                      ))}
                    </div>
                  </div>
                </Section>

                <Section number="2" title="Geographical Context" icon="location_on">
                  <PremiumInput 
                    label="Location / Area Name" 
                    name="location" 
                    value={form.location} 
                    onChange={handleChange}
                    placeholder="e.g. Downtown Campus District" 
                    required 
                    icon="location_on"
                  />
                  <PremiumInput 
                    label="Full Address" 
                    name="address" 
                    value={form.address} 
                    onChange={handleChange}
                    placeholder="Street address, building name..." 
                    icon="map"
                  />
                  <div className="grid-2-stack" style={{ gap: '1.25rem' }}>
                    <PremiumInput 
                      label="Latitude" 
                      name="lat" 
                      value={form.lat} 
                      onChange={handleChange}
                      type="number" 
                      placeholder="e.g. -1.2921" 
                      icon="explore"
                    />
                    <PremiumInput 
                      label="Longitude" 
                      name="lng" 
                      value={form.lng} 
                      onChange={handleChange}
                      type="number" 
                      placeholder="e.g. 36.8219" 
                      icon="explore"
                    />
                  </div>
                  <PremiumInput 
                    label="Distance to Campus" 
                    name="distanceToCampus" 
                    value={form.distanceToCampus} 
                    onChange={handleChange}
                    placeholder="e.g. 5 min walk, 10 min bus" 
                    icon="directions_walk"
                  />

                  <div style={{ marginTop: '1.5rem', marginBottom: '1rem' }}>
                    <label className="input-label" style={{ marginBottom: '0.75rem', display: 'block' }}>Map Location Picker</label>
                    <MapPicker 
                      lat={Number(form.lat) || -1.2921} 
                      lng={Number(form.lng) || 36.8219} 
                      onChange={({ lat, lng }) => {
                        setForm(prev => ({ ...prev, lat, lng }));
                      }} 
                    />
                  </div>
                </Section>

                <Section number="3" title="Visual Identity" icon="photo_library">
                  <div {...getRootProps()} style={{
                    border: `2px dashed ${isDragActive ? 'var(--primary)' : 'rgba(171,173,178,0.3)'}`,
                    borderRadius: 'var(--radius-lg)', padding: '3rem 2rem',
                    textAlign: 'center', cursor: 'pointer',
                    background: isDragActive ? 'rgba(106,28,246,0.05)' : 'var(--surface-container-low)',
                    transition: 'all 0.25s ease', marginBottom: '1.5rem',
                  }}>
                    <input {...getInputProps()} />
                    <span className="material-symbols-rounded" style={{ fontSize: '48px', color: isDragActive ? 'var(--primary)' : 'var(--outline)', display: 'block', marginBottom: '0.75rem' }}>cloud_upload</span>
                    <p style={{ fontWeight: 600, color: isDragActive ? 'var(--primary)' : 'var(--on-surface)', marginBottom: '0.4rem' }}>
                      {isDragActive ? 'Drop photos here...' : 'Drop your sanctuary photos here'}
                    </p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--outline)' }}>PNG, JPG up to 10MB · Max 5 photos</p>
                  </div>

                  {images.length > 0 && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '0.75rem' }}>
                      {images.map((img, i) => (
                        <div key={i} style={{ position: 'relative', borderRadius: 'var(--radius-md)', overflow: 'hidden', aspectRatio: '1' }}>
                          <img src={img.preview} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          <button onClick={() => setImages(prev => prev.filter((_, j) => j !== i))} type="button"
                            style={{
                              position: 'absolute', top: '0.3rem', right: '0.3rem',
                              background: 'rgba(0,0,0,0.6)', border: 'none', borderRadius: '50%',
                              width: '24px', height: '24px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}>
                            <span className="material-symbols-rounded" style={{ color: 'white', fontSize: '14px' }}>close</span>
                          </button>
                          {i === 0 && (
                            <span style={{
                              position: 'absolute', bottom: '0.3rem', left: '0.3rem',
                              background: 'var(--primary)', color: 'white', fontSize: '0.65rem', fontWeight: 700,
                              padding: '0.15rem 0.4rem', borderRadius: 'var(--radius-full)',
                            }}>COVER</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </Section>
              </div>

              <div style={{ position: 'sticky', top: '90px' }} className="detail-sidebar">
                 <div className="glass-v3-3d" style={{
                   background: 'linear-gradient(135deg, #050505 0%, #1a0833 100%)',
                   padding: '2rem',
                   marginBottom: '1.5rem', position: 'relative', overflow: 'hidden',
                   border: '1px solid rgba(139, 92, 246, 0.3)'
                 }}>
                   <BlobBackground variant="subtle" />
                   <div style={{ position: 'relative', zIndex: 1 }}>
                    <div style={{
                      width: '40px', height: '40px', background: 'rgba(255,255,255,0.15)',
                      borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      marginBottom: '1rem',
                    }}>
                      <span className="material-symbols-rounded icon-filled" style={{ color: '#fbbf24', fontSize: '20px' }}>tips_and_updates</span>
                    </div>
                    <h4 style={{ color: 'white', fontFamily: 'var(--font-headline)', marginBottom: '0.75rem', fontSize: '1rem' }}>Host Tip</h4>
                    <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem', lineHeight: 1.7 }}>
                      Properties with at least <strong style={{ color: '#fbbf24' }}>5 high-resolution photos</strong> and a detailed community description receive <strong style={{ color: '#34d399' }}>40% more interest</strong> from prospective students.
                    </p>
                  </div>
                </div>

                 <div className="glass-v3-3d" style={{ 
                   background: 'var(--surface-container-low)', 
                   padding: '1.75rem', 
                   boxShadow: '0 16px 32px rgba(0,0,0,0.3)', 
                   marginBottom: '1.5rem',
                   border: '1px solid var(--glass-border)'
                 }}>
                   <h4 className="title-sm" style={{ marginBottom: '1.5rem', color: 'var(--primary)', letterSpacing: '0.05em' }}>Real-time Preview</h4>
                   <div style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', marginBottom: '1.25rem', background: 'var(--surface)', height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--glass-border)' }}>
                    {images[0] ? (
                      <img src={images[0].preview} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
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

                {/* Submit */}
                <button type="submit" disabled={loading} className="btn btn-primary"
                  style={{ width: '100%', justifyContent: 'center', padding: '1.1rem', fontSize: '1rem', opacity: loading ? 0.7 : 1 }}>
                  {loading ? (
                    <>
                      <span className="material-symbols-rounded" style={{ animation: 'spin 1s linear infinite', fontSize: '18px' }}>progress_activity</span>
                      Publishing...
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-rounded" style={{ fontSize: '18px' }}>rocket_launch</span>
                      Publish Listing
                    </>
                  )}
                </button>
                <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
              </div>
            </div>
          </form>
        </div>
      </section>

      <Footer />
    </div>
  );
}
