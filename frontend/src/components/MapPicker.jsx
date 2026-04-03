import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Custom stylized marker icon helper
const getCustomIcon = () => {
  if (typeof L === 'undefined') return undefined;
  return new L.Icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/684/684908.png', // Red pin or similar
    iconSize: [35, 35],
    iconAnchor: [17, 35],
    popupAnchor: [0, -35],
  });
};

const customIcon = typeof L !== 'undefined' ? getCustomIcon() : null;

function LocationMarker({ position, setPosition }) {
  const map = useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      setPosition([lat, lng]);
      map.flyTo(e.latlng, map.getZoom());
    },
  });

  return position === null || isNaN(position[0]) || isNaN(position[1]) ? null : (
    <Marker position={position} icon={customIcon || undefined} />
  );
}

function ChangeView({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center && !isNaN(center[0]) && !isNaN(center[1])) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
}

export default function MapPicker({ lat, lng, onChange }) {
  const isValidCoord = (l1, l2) => typeof l1 === 'number' && typeof l2 === 'number' && !isNaN(l1) && !isNaN(l2);
  
  const [position, setPosition] = useState(isValidCoord(lat, lng) ? [lat, lng] : [-1.2921, 36.8219]); // Default to Nairobi
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (lat && lng) {
      setPosition([lat, lng]);
    }
  }, [lat, lng]);

  const handlePositionChange = (newPos) => {
    setPosition(newPos);
    if (onChange) {
      onChange({ lat: newPos[0], lng: newPos[1] });
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setSearching(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`
      );
      const data = await response.json();
      if (data && data.length > 0) {
        const { lat, lon } = data[0];
        const newPos = [parseFloat(lat), parseFloat(lon)];
        handlePositionChange(newPos);
      } else {
        alert('Location not found. Please try a different search term.');
      }
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="map-picker-container" style={{ position: 'relative', width: '100%', height: '350px', borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--glass-border)', boxShadow: 'var(--shadow-ambient)' }}>
      {/* Search Overlay */}
      <div style={{
        position: 'absolute', top: '12px', left: '12px', right: '12px', zIndex: 1000,
        display: 'flex', gap: '8px'
      }}>
        <div style={{ flex: 1, display: 'flex', gap: '8px' }}>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleSearch(e); } }}
            placeholder="Search for a location or address..."
            className="input-field"
            style={{
              background: 'var(--surface-container-low)',
              backdropFilter: 'blur(10px)',
              border: '1px solid var(--glass-border)',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.85rem',
              color: 'var(--on-surface)',
              width: '100%',
              boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
            }}
          />
          <button
            type="button"
            onClick={handleSearch}
            disabled={searching}
            className="btn btn-primary btn-sm"
            style={{ padding: '0 1rem', shrink: 0, height: 'auto' }}
          >
            {searching ? '...' : <span className="material-symbols-rounded">search</span>}
          </button>
        </div>
      </div>

      <MapContainer
        center={position}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        />
        <ChangeView center={position} />
        <LocationMarker position={position} setPosition={handlePositionChange} />
      </MapContainer>

      <div style={{
        position: 'absolute', bottom: '12px', left: '12px', zIndex: 1000,
        background: 'var(--surface-container-low)', padding: '6px 12px',
        borderRadius: 'var(--radius-full)', border: '1px solid var(--glass-border)',
        fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)'
      }}>
        📍 Click to pin location
      </div>
    </div>
  );
}
