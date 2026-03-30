import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({ listings: 0, saved: 0 });
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    preferredCurrency: user?.preferredCurrency || 'LKR',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Re-sync if user object changes (e.g., after update or refresh)
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.name,
        email: user.email,
        preferredCurrency: user.preferredCurrency || 'LKR'
      }));
    }
  }, [user]);

  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        if (user?.role === 'landlord') {
          const { data } = await api.get('/listings/my-listings');
          setStats(prev => ({ ...prev, listings: data.length }));
        }
        const { data: userData } = await api.get('/auth/me');
        setStats(prev => ({ ...prev, saved: userData.savedListings?.length || 0 }));
      } catch (err) {}
    };
    fetchStats();
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
      return toast.error('New passwords do not match');
    }

    setLoading(true);
    try {
      const { data } = await api.put('/users/profile', {
        name: formData.name,
        email: formData.email,
        preferredCurrency: formData.preferredCurrency,
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword
      });
      
      updateUser(data);
      toast.success('Profile updated successfully! ✨');
      setEditMode(false);
      setFormData(prev => ({ ...prev, currentPassword: '', newPassword: '', confirmPassword: '' }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--background)' }}>
      <Navbar />

      <main style={{ flex: 1, padding: '7rem 1.5rem 4rem' }}>
        <div className="container" style={{ maxWidth: '800px' }}>
          
          <div style={{ marginBottom: '3rem', textAlign: 'center' }}>
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              style={{ 
                width: '100px', height: '100px', borderRadius: '32px',
                background: 'var(--gradient-hero)', margin: '0 auto 1.5rem',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: 'var(--shadow-primary-glow)',
                fontSize: '2.5rem', fontWeight: 800, color: 'white'
              }}
            >
              {user.name.charAt(0).toUpperCase()}
            </motion.div>
            <h1 className="headline-lg" style={{ color: 'var(--on-surface)', marginBottom: '0.5rem' }}>{user.name}</h1>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
              <span className="chip" style={{ background: 'rgba(139, 92, 246, 0.1)', color: 'var(--primary)' }}>
                {user.role.toUpperCase()} Member
              </span>
              <span className="chip" style={{ background: 'var(--surface-container)', color: 'var(--on-surface-variant)' }}>
                Active since {new Date(user.createdAt || Date.now()).getFullYear()}
              </span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
            
            {/* Stats / Info */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="card" style={{ padding: '2rem', background: 'var(--surface-container-low)', border: '1px solid var(--glass-border)' }}>
                <h3 className="title-md" style={{ color: 'var(--on-surface)', marginBottom: '1.5rem' }}>Account Statistics</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--on-surface-variant)' }}>
                      <span className="material-symbols-rounded" style={{ fontSize: '20px' }}>favorite</span>
                      <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>Saved Listings</span>
                    </div>
                    <span style={{ fontWeight: 800, color: 'var(--on-surface)', fontSize: '1.1rem' }}>{stats.saved}</span>
                  </div>
                  {user.role === 'landlord' && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--on-surface-variant)' }}>
                        <span className="material-symbols-rounded" style={{ fontSize: '20px' }}>home_work</span>
                        <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>Managed Properties</span>
                      </div>
                      <span style={{ fontWeight: 800, color: 'var(--on-surface)', fontSize: '1.1rem' }}>{stats.listings}</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--on-surface-variant)' }}>
                      <span className="material-symbols-rounded" style={{ fontSize: '20px' }}>alternate_email</span>
                      <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>Verified Email</span>
                    </div>
                    <span className="material-symbols-rounded" style={{ color: '#10b981' }}>verified</span>
                  </div>
                </div>
              </div>

              <div className="card" style={{ padding: '2rem', background: 'var(--surface-container-low)', border: '1px solid var(--glass-border)' }}>
                <h3 className="title-md" style={{ color: 'var(--on-surface)', marginBottom: '1rem' }}>Identity Verification</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--on-surface-variant)', lineHeight: 1.6 }}>
                  Your identity is verified as a <strong>{user.role}</strong>. Landlords can post up to 10 verified listings. Students can report and review properties.
                </p>
              </div>
            </div>

            {/* Profile Settings */}
            <div className="card" style={{ padding: '2.5rem', background: 'var(--surface-container-low)', border: '1px solid var(--glass-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h3 className="title-md" style={{ color: 'var(--on-surface)' }}>Personal Details</h3>
                <button 
                  onClick={() => setEditMode(!editMode)}
                  style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                >
                  <span className="material-symbols-rounded" style={{ fontSize: '18px' }}>{editMode ? 'close' : 'edit'}</span>
                  {editMode ? 'Cancel' : 'Edit Profile'}
                </button>
              </div>

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'grid', gap: '1.25rem' }}>
                  <div>
                    <label className="input-label">Full Name</label>
                    <input 
                      type="text" 
                      className="input-field"
                      disabled={!editMode}
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="input-label">Email Address</label>
                    <input 
                      type="email" 
                      className="input-field"
                      disabled={!editMode}
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <label className="input-label">Preferred Currency</label>
                    <select 
                      className="input-field"
                      disabled={!editMode}
                      value={formData.preferredCurrency}
                      onChange={e => setFormData({ ...formData, preferredCurrency: e.target.value })}
                    >
                      <option value="LKR">LKR (Rs.)</option>
                      <option value="USD">USD ($)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="EUR">EUR (€)</option>
                    </select>
                  </div>
                  
                  <AnimatePresence>
                    {editMode && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}
                      >
                        <hr style={{ border: 'none', borderTop: '1px solid var(--glass-border)', margin: '0.5rem 0' }} />
                        
                        <div>
                          <label className="input-label">New Password (optional)</label>
                          <input 
                            type="password" 
                            className="input-field"
                            placeholder="Min 6 characters"
                            value={formData.newPassword}
                            onChange={e => setFormData({ ...formData, newPassword: e.target.value })}
                          />
                        </div>
                        
                        {formData.newPassword && (
                          <div>
                            <label className="input-label">Confirm New Password</label>
                            <input 
                              type="password" 
                              className="input-field"
                              value={formData.confirmPassword}
                              onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })}
                            />
                          </div>
                        )}

                        <div>
                          <label className="input-label">Current Password (to save changes)</label>
                          <input 
                            type="password" 
                            className="input-field"
                            required
                            value={formData.currentPassword}
                            onChange={e => setFormData({ ...formData, currentPassword: e.target.value })}
                          />
                        </div>

                        <button 
                          type="submit" 
                          disabled={loading}
                          className="btn btn-primary" 
                          style={{ marginTop: '1rem', justifyContent: 'center' }}
                        >
                          {loading ? 'Saving Updates...' : 'Save Profile Changes'}
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </form>
            </div>

          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
