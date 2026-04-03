import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';
import PremiumInput from '../components/PremiumInput';

// Custom Marker Icon for Price Tags
const createPriceIcon = (price, isBest) => {
  return L.divIcon({
    className: 'custom-price-marker',
    html: `
      <div style="
        background: ${isBest ? 'var(--primary)' : '#1c2437'};
        color: ${isBest ? 'white' : 'var(--primary)'};
        border: 2px solid var(--primary);
        padding: 4px 10px;
        border-radius: 20px;
        font-weight: 800;
        font-size: 12px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        white-space: nowrap;
        transform: translate(-50%, -100%);
        transition: all 0.3s ease;
        display: flex;
        align-items: center;
        gap: 4px;
      ">
        <span class="material-symbols-rounded" style="font-size: 12px;">location_on</span>
        $${price}
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
};

// Map Controller for Auto HUD actions
function MapController({ center, zoom, highlights }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, zoom || 14, { duration: 2 });
    }
  }, [center, zoom, map]);
  return null;
}

export default function BoardingFinder() {
  const [messages, setMessages] = useState([
    { role: 'assistant', text: "Hello! I'm your Virtual Assistant. Tell me where you need to be and what matters most (budget, vibe, distance)." }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  // Seed map pins from cache immediately so the map isn't empty on revisit
  const [listings, setListings] = useState([]);
  const [bestMatch, setBestMatch] = useState(null);
  const [mapConfig, setMapConfig] = useState({ center: [-1.2921, 36.8219], zoom: 13 }); // Matches Ethereal Heights seed location
  const [useDefaultMap, setUseDefaultMap] = useState(() => localStorage.getItem('map_default_ui') === 'true');
  const chatEndRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('map_default_ui', useDefaultMap);
  }, [useDefaultMap]);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
    // Default load all listings for map
    fetchInitialListings();
  }, []);

  const fetchInitialListings = async () => {
    try {
      const { data } = await api.get('/listings');
      setListings(data.listings);
    } catch (err) {
      console.error("Failed to load initial map data");
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const { data } = await api.post('/ai/assistant', { prompt: userMsg }, { timeout: 30000 });

      setMessages(prev => [...prev, {
        role: 'assistant',
        text: data.reply,
        filters: data.filters
      }]);

      if (data.listings?.length > 0) {
        setListings(data.listings);
        if (data.bestMatch) {
          setBestMatch(data.bestMatch);
          if (data.bestMatch.lat && data.bestMatch.lng) {
            setMapConfig({ center: [data.bestMatch.lat, data.bestMatch.lng], zoom: 15 });
          }
        }
      } else {
        toast.error("No exact matches found. Showing general area.");
      }
    } catch (err) {
      toast.error("AI Assistant is offline. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--background)', color: 'var(--on-surface)' }}>
      <Navbar />

      <main style={{ flex: 1, display: 'flex', overflow: 'hidden', position: 'relative', marginTop: '72px' }}>

        {/* Sidebar */}
        <aside style={{
          width: '400px', background: 'var(--surface-container)', borderRight: '1px solid var(--glass-border)',
          display: 'flex', flexDirection: 'column', zIndex: 10,
          transition: 'all 0.3s ease'
        }} className="concierge-sidebar">

          <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--glass-border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'var(--font-headline)', color: 'var(--on-surface)' }}>
                <span className="material-symbols-rounded" style={{ color: 'var(--primary)' }}>auto_awesome</span>
                Search Assistant
              </h2>
              <span style={{ fontSize: '10px', fontWeight: 800, background: 'rgba(106,28,246,0.1)', color: 'var(--primary)', padding: '2px 6px', borderRadius: '4px', letterSpacing: '0.05em' }}>Virtual Assistant v1.0</span>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--on-surface-variant)', opacity: 0.7, marginTop: '0.25rem' }}>Describe your perfect stay in natural language.</p>
            
            {/* Map Mode Toggle */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1.25rem', padding: '0.85rem 1rem', background: 'rgba(106,28,246,0.04)', borderRadius: '14px', border: '1px solid var(--glass-border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <span className="material-symbols-rounded" style={{ fontSize: '20px', color: useDefaultMap ? 'var(--primary)' : 'var(--outline)' }}>{useDefaultMap ? 'map' : 'dark_mode'}</span>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--on-surface)', letterSpacing: '0.02em' }}>Default Map UI</span>
                  <span style={{ fontSize: '10px', color: 'var(--outline)', fontWeight: 600 }}>{useDefaultMap ? 'OpenStreetMap Active' : 'Designer Theme Active'}</span>
                </div>
              </div>
              <button 
                onClick={() => setUseDefaultMap(!useDefaultMap)}
                aria-label="Toggle map theme"
                style={{
                  width: '48px', height: '24px', borderRadius: '12px',
                  background: useDefaultMap ? 'var(--primary)' : 'var(--surface-container-highest)',
                  position: 'relative', transition: 'all 0.3s ease', cursor: 'pointer', border: '1px solid rgba(255,255,255,0.1)'
                }}
              >
                <div style={{
                  position: 'absolute', top: '2px', left: useDefaultMap ? '26px' : '2px',
                  width: '18px', height: '18px', borderRadius: '50%', background: 'white',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                }} />
              </button>
            </div>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }} className="custom-scrollbar">
            <AnimatePresence>
              {messages.map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{
                    display: 'flex', gap: '0.75rem',
                    flexDirection: m.role === 'user' ? 'row-reverse' : 'row'
                  }}
                >
                  <div style={{
                    width: '32px', height: '32px', borderRadius: '8px',
                    background: m.role === 'user' ? 'var(--primary)' : 'rgba(106,28,246,0.1)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', shrink: 0
                  }}>
                    <span className="material-symbols-rounded" style={{ fontSize: '18px', color: m.role === 'user' ? 'white' : 'var(--primary)' }}>
                      {m.role === 'user' ? 'person' : 'robot_2'}
                    </span>
                  </div>
                  <div style={{
                    background: m.role === 'user' ? 'var(--primary)' : 'var(--surface-container-high)',
                    padding: '1.25rem', borderRadius: '1.25rem', fontSize: '0.875rem', lineHeight: 1.6,
                    maxWidth: '85%', color: m.role === 'user' ? 'white' : 'var(--on-surface)',
                    border: m.role === 'assistant' ? '1px solid var(--glass-border)' : 'none',
                    boxShadow: m.role === 'assistant' ? 'var(--shadow-ambient)' : 'none'
                  }}>
                    {m.text}
                    {m.filters && (
                      <div style={{ marginTop: '0.75rem', display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                        {Object.entries(m.filters).map(([key, val]) => (
                          <span key={key} style={{
                            fontSize: '10px', fontWeight: 800, padding: '2px 8px',
                            background: 'rgba(106,28,246,0.1)', color: 'var(--primary)',
                            borderRadius: '4px', border: '1px solid rgba(106,28,246,0.2)',
                            textTransform: 'uppercase'
                          }}>
                            {key}: {Array.isArray(val) ? val.join(', ') : val}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            <div ref={chatEndRef} />
          </div>

          <div style={{ padding: '1.25rem', background: 'var(--background)', borderTop: '1px solid var(--glass-border)' }}>
            <form onSubmit={handleSend} style={{ position: 'relative' }}>
              <PremiumInput 
                name="chat-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your preferences..."
                rows={2}
                icon="auto_awesome"
                style={{ marginBottom: 0 }}
              >
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    position: 'absolute', bottom: '8px', right: '8px',
                    padding: '8px', background: 'var(--primary)', color: 'white',
                    borderRadius: '10px', cursor: loading ? 'not-allowed' : 'pointer',
                    opacity: loading ? 0.6 : 1, transition: 'all 0.2s',
                    boxShadow: 'var(--shadow-primary-glow)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    border: 'none', zIndex: 2
                  }}
                >
                  <span className="material-symbols-rounded" style={{ fontSize: '20px' }}>send</span>
                </button>
              </PremiumInput>
            </form>
          </div>
        </aside>

        {/* Map Section */}
        <section style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
          <MapContainer
            center={mapConfig.center}
            zoom={mapConfig.zoom}
            style={{ height: '100%', width: '100%', zIndex: 1 }}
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
            <MapController center={mapConfig.center} zoom={mapConfig.zoom} />
            
            {/* Custom Map Controls (HUD) */}
            <div className="leaflet-top leaflet-right" style={{ pointerEvents: 'none', margin: '24px' }}>
              <div style={{ pointerEvents: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ background: 'var(--surface-container-high)', border: '1px solid var(--glass-border)', borderRadius: '12px', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: 'var(--shadow-ambient)' }}>
                  <button className="map-btn" onClick={() => mapConfig.zoom < 18 && setMapConfig(prev => ({ ...prev, zoom: prev.zoom + 1 }))} aria-label="Zoom in">
                    <span className="material-symbols-rounded">add</span>
                  </button>
                  <button className="map-btn" style={{ borderTop: '1px solid var(--glass-border)' }} onClick={() => mapConfig.zoom > 1 && setMapConfig(prev => ({ ...prev, zoom: prev.zoom - 1 }))} aria-label="Zoom out">
                    <span className="material-symbols-rounded">remove</span>
                  </button>
                </div>
                <button 
                  onClick={() => {
                    if (navigator.geolocation) {
                      navigator.geolocation.getCurrentPosition(
                        (pos) => {
                          const { latitude, longitude } = pos.coords;
                          setMapConfig({ center: [latitude, longitude], zoom: 16 });
                        },
                        () => toast.error("Location access denied")
                      );
                    } else {
                      toast.error("Geolocation not supported");
                    }
                  }}
                  style={{ padding: '14px', background: 'var(--primary)', color: 'white', borderRadius: '12px', border: 'none', cursor: 'pointer', boxShadow: 'var(--shadow-primary-glow)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  aria-label="My location"
                >
                  <span className="material-symbols-rounded">my_location</span>
                </button>
              </div>
            </div>

            {listings.map(l => (
              l.lat && l.lng && (
                <Marker
                  key={l._id}
                  position={[l.lat, l.lng]}
                  icon={createPriceIcon(l.price, l._id === bestMatch?._id)}
                  eventHandlers={{
                    click: () => {
                      setBestMatch(l);
                      setMapConfig({ center: [l.lat, l.lng], zoom: 16 });
                    }
                  }}
                >
                  <Popup className="tech-popup">
                    <div style={{ padding: '0.5rem' }}>
                      <h4 style={{ margin: 0, fontSize: '0.9rem', color: 'var(--on-surface)' }}>{l.title}</h4>
                      <p style={{ margin: '4px 0', fontSize: '0.75rem', color: 'var(--on-surface-variant)', opacity: 0.8 }}>{l.location}</p>
                      <button
                        onClick={() => window.location.href = `/listing/${l._id}`}
                        style={{ width: '100%', padding: '8px', background: 'var(--primary)', color: 'white', borderRadius: '8px', fontSize: '11px', fontWeight: 800, marginTop: '10px', border: 'none' }}
                      >
                        VIEW PROPERTY
                      </button>
                    </div>
                  </Popup>
                </Marker>
              )
            ))}
          </MapContainer>
          <AnimatePresence>
            {bestMatch && (
              <motion.div
                initial={{ opacity: 0, y: 100, x: '-50%' }}
                animate={{ opacity: 1, y: 0, x: '-50%' }}
                exit={{ opacity: 0, y: 100, x: '-50%' }}
                style={{
                  position: 'absolute', bottom: '24px', left: '50%',
                  width: '90%', maxWidth: '640px', zIndex: 100,
                  background: 'var(--surface-container-lowest)', border: '1px solid var(--primary)',
                  borderRadius: '24px', boxShadow: '0 32px 64px -16px rgba(0,0,0,0.3)',
                  overflow: 'hidden', display: 'flex'
                }}
                className="best-match-card"
              >
                <div style={{ width: '220px', height: '200px', position: 'relative', shrink: 0 }} className="hide-on-mobile">
                  <img
                    src={bestMatch.images?.[0] || 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=600'}
                    alt={bestMatch.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <div style={{ position: 'absolute', top: '12px', left: '12px', background: '#10b981', color: 'white', fontSize: '10px', fontWeight: 900, padding: '4px 8px', borderRadius: '6px', textTransform: 'uppercase' }}>Available</div>
                </div>
                <div style={{ flex: 1, padding: '1.75rem', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h3 style={{ fontSize: '1.4rem', fontWeight: 800, fontFamily: 'var(--font-headline)', color: 'var(--on-surface)' }}>{bestMatch.title}</h3>
                      <p style={{ fontSize: '0.8rem', color: 'var(--on-surface-variant)', display: 'flex', alignItems: 'center', gap: '6.9271px', marginTop: '6px', opacity: 0.8 }}>
                        <span className="material-symbols-rounded" style={{ fontSize: '16px', color: 'var(--primary)' }}>location_on</span>
                        {bestMatch.location}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--primary)' }}>${bestMatch.price}</span>
                      <span style={{ display: 'block', fontSize: '10px', color: 'var(--on-surface-variant)', opacity: 0.6, fontWeight: 800, textTransform: 'uppercase' }}>Per {bestMatch.priceUnit}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.6rem', margin: '1.25rem 0' }}>
                    {bestMatch.amenities?.slice(0, 3).map(a => (
                      <span key={a} style={{ fontSize: '10px', fontWeight: 800, padding: '5px 10px', background: 'var(--surface-container-high)', color: 'var(--on-surface)', borderRadius: '8px', border: '1px solid var(--glass-border)', textTransform: 'uppercase' }}>{a}</span>
                    ))}
                  </div>
                  <div style={{ marginTop: 'auto', display: 'flex', gap: '1rem' }}>
                    <button
                      onClick={() => window.location.href = `/listing/${bestMatch._id}`}
                      style={{ flex: 1, padding: '0.9rem', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '14px', fontWeight: 800, cursor: 'pointer', transition: 'all 0.2s', boxShadow: 'var(--shadow-primary-glow)' }}
                    >
                      Book Express
                    </button>
                    <button style={{ padding: '0.9rem', background: 'transparent', border: '1px solid var(--glass-border)', borderRadius: '14px', color: 'var(--on-surface)', transition: 'all 0.2s' }}>
                      <span className="material-symbols-rounded">favorite</span>
                    </button>
                    <button onClick={() => setBestMatch(null)} style={{ padding: '0.9rem', background: 'transparent', border: '1px solid var(--glass-border)', borderRadius: '14px', color: 'var(--on-surface)', transition: 'all 0.2s' }}>
                      <span className="material-symbols-rounded">close</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Legend */}
          <div style={{ position: 'absolute', bottom: '24px', right: '24px', zIndex: 10 }} className="hide-on-mobile">
            <div style={{ background: 'var(--glass-bg)', backdropFilter: 'var(--glass-blur)', padding: '0.85rem 1.25rem', borderRadius: '14px', border: '1px solid var(--glass-border)', display: 'flex', gap: '1.25rem', fontSize: '11px', color: 'var(--on-surface)', fontWeight: 700 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--primary)', boxShadow: 'var(--shadow-primary-glow)' }} />
                <span>Best Match</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '12px', height: '12px', borderRadius: '50%', border: '2px solid var(--primary)', background: 'transparent' }} />
                <span>Available</span>
              </div>
            </div>
          </div>
        </section>

      </main>

      <style>{`
        .concierge-sidebar::-webkit-scrollbar { width: 5px; }
        .concierge-sidebar::-webkit-scrollbar-track { background: transparent; }
        .concierge-sidebar::-webkit-scrollbar-thumb { background: var(--outline-variant); border-radius: 10px; }
        
        .map-btn { padding: 14px; background: transparent; color: var(--on-surface); border: none; cursor: pointer; transition: all 0.2s; display: flex; align-items: center; justify-content: center; }
        .map-btn:hover { background: rgba(106, 28, 246, 0.08); }

        .tech-popup .leaflet-popup-content-wrapper {
          background: var(--surface-container-lowest); color: var(--on-surface); border: 1px solid var(--primary); border-radius: 16px; padding: 0.5rem;
        }
        .tech-popup .leaflet-popup-tip { background: var(--surface-container-lowest); border: 1px solid var(--primary); }

        @media (max-width: 768px) {
          .concierge-sidebar { 
            position: absolute; bottom: 0; left: 0; right: 0; top: auto; width: 100% !important; 
            height: 380px; z-index: 200; border-top: 1px solid var(--glass-border); 
            background: var(--glass-bg) !important; backdrop-filter: var(--glass-blur);
          }
          .best-match-card { bottom: 390px !important; width: 95% !important; }
        }
      `}</style>
    </div>
  );
}
