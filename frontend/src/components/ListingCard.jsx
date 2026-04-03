import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const AMENITY_ICONS = {
  'WiFi': 'wifi', 'High-Speed WiFi': 'wifi', 'Gym': 'fitness_center', 'Gym Access': 'fitness_center',
  'Parking': 'local_parking', 'Kitchen': 'kitchen', 'Laundry': 'local_laundry_service',
  'En-suite Bathroom': 'bathroom', 'Study Desk': 'desk', 'Air Conditioning': 'ac_unit',
  'Balcony': 'balcony', 'Private Balcony': 'balcony', 'Rooftop Access': 'deck',
  'Concierge': 'concierge', 'Cleaning Service': 'cleaning_services', 'Smart TV': 'tv',
  'Swimming Pool': 'pool', 'Spa Access': 'spa', 'Study Rooms': 'menu_book',
};

import CurrencyPrice from './CurrencyPrice';

export default function ListingCard({
  listing,
  onSaveToggle,
  isSaved = false,
  compact = false,
  hideSaveButton = false,
  titleAction = null,
  imageOverlay = null
}) {
  const { user } = useAuth();
  const [saved, setSaved] = useState(isSaved);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { toast.error('Sign in to save listings'); return; }
    setSaving(true);
    try {
      const { data } = await api.post(`/users/save/${listing._id}`);
      setSaved(data.saved);
      toast.success(data.saved ? '❤️ Saved to your list!' : 'Removed from saved');
      onSaveToggle?.(listing._id, data.saved);
    } catch (err) {
      toast.error('Could not save listing');
    } finally {
      setSaving(false);
    }
  };

  const availabilityChip = {
    available: { cls: 'chip chip-available', label: 'Available' },
    limited: { cls: 'chip chip-limited', label: 'Limited' },
    full: { cls: 'chip chip-full', label: 'Full' },
  }[listing.availability] || { cls: 'chip chip-available', label: 'Available' };

  const imageUrl = listing.images?.[0] ||
    `https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=600&q=80`;

  const navigate = useNavigate();

  const handleCardClick = (e) => {
    // Prevent navigation if clicking on buttons, chips, or links
    if (e.target.closest('button') || e.target.closest('a') || e.target.closest('.chip')) return;
    navigate(`/listing/${listing._id}`);
  };

  return (
    <div 
      onClick={handleCardClick} 
      className="card hover-lift" 
      style={{ position: 'relative', cursor: 'pointer', display: 'block' }}
    >
      {/* Image */}
      <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0' }}>
        <img
          src={imageUrl}
          alt={listing.title}
          style={{
            width: '100%', height: compact ? '180px' : '220px',
            objectFit: 'cover',
            transition: 'transform 0.5s cubic-bezier(0.4,0,0.2,1)',
          }}
          onMouseOver={e => e.currentTarget.style.transform = 'scale(1.06)'}
          onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
        />
        {/* Gradient overlay */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to top, rgba(44,47,51,0.4) 0%, transparent 60%)',
        }} />
        {/* Availability chip */}
        <div style={{ position: 'absolute', top: '1rem', left: '1rem' }} className="chip-container">
          <span className={availabilityChip.cls}>{availabilityChip.label}</span>
        </div>
        {/* Type badge */}
        <div style={{ position: 'absolute', top: '1rem', right: '3.5rem' }} className="chip-container">
          <span className="chip" style={{ 
            textTransform: 'capitalize', 
            background: 'rgba(209, 250, 229, 0.45)', 
            color: '#065f46',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(209, 250, 229, 0.5)'
          }}>{listing.type}</span>
        </div>
        {/* Save button */}
        {!hideSaveButton && (
          <button
            onClick={handleSave}
            disabled={saving}
            aria-label={saved ? 'Remove from saved' : 'Save listing'}
            style={{
              position: 'absolute', top: '0.85rem', right: '0.85rem',
              width: '34px', height: '34px',
              background: 'var(--glass-bg)',
              backdropFilter: 'var(--glass-blur)',
              borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '1px solid var(--glass-border)', cursor: 'pointer',
              transition: 'all 0.2s ease',
              transform: saving ? 'scale(0.9)' : 'scale(1)',
              zIndex: 20
            }}>
            <span
              className={`material-symbols-rounded ${saved ? 'icon-filled' : ''}`}
              style={{ fontSize: '18px', color: saved ? '#e11d48' : 'var(--on-surface-variant)' }}>
              favorite
            </span>
          </button>
        )}
        {/* Price overlay at bottom */}
        <div style={{
          position: 'absolute', bottom: '1rem', left: '1rem',
          color: 'white',
        }}>
          <CurrencyPrice 
            price={listing.price} 
            priceUnit={listing.priceUnit} 
            style={{ fontFamily: 'var(--font-headline)', fontWeight: 800, fontSize: '1.4rem' }} 
          />
        </div>
        {/* Custom image overlay (Edit/Delete buttons, etc.) */}
        {imageOverlay && <div style={{ position: 'relative', zIndex: 20 }}>{imageOverlay}</div>}
      </div>

      {/* Content */}
      <div style={{ padding: '1.25rem 1.5rem 1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem', gap: '1rem' }}>
          <h3 className="title-md" style={{ color: 'var(--on-surface)', margin: 0, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', flex: 1 }}>
            {listing.title}
          </h3>
          <div style={{ position: 'relative', zIndex: 20 }}>{titleAction}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.75rem' }}>
          <span className="material-symbols-rounded" style={{ fontSize: '14px', color: 'var(--outline)' }}>location_on</span>
          <span style={{ fontSize: '0.82rem', color: 'var(--on-surface-variant)' }}>{listing.location}</span>
          {listing.distanceToCampus && (
            <>
              <span style={{ color: 'var(--outline-variant)', fontSize: '0.8rem' }}>·</span>
              <span className="label-md" style={{ color: 'var(--primary)', fontSize: '0.7rem' }}>
                {listing.distanceToCampus}
              </span>
            </>
          )}
        </div>

        {/* Rating */}
        {listing.rating > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.85rem' }}>
            <span className="stars">
              {'★'.repeat(Math.round(listing.rating))}{'☆'.repeat(5 - Math.round(listing.rating))}
            </span>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--on-surface)' }}>{listing.rating.toFixed(1)}</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--outline)' }}>({listing.reviewCount} reviews)</span>
          </div>
        )}

        {/* Amenities */}
        {!compact && listing.amenities?.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {listing.amenities.slice(0, 4).map((a) => (
              <span key={a} className="chip" style={{ fontSize: '0.7rem', padding: '0.2rem 0.65rem' }}>
                <span className="material-symbols-rounded" style={{ fontSize: '13px' }}>
                  {AMENITY_ICONS[a] || 'check_circle'}
                </span>
                {a}
              </span>
            ))}
            {listing.amenities.length > 4 && (
              <span className="chip" style={{ fontSize: '0.7rem', padding: '0.2rem 0.65rem', background: 'var(--surface-container)' }}>
                +{listing.amenities.length - 4} more
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
