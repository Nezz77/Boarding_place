import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BlobBackground from '../components/BlobBackground';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import CurrencyPrice from '../components/CurrencyPrice';

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [listings, setListings] = useState([]);
  const [reports, setReports] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  // Custom Confirmation Modal State
  const [confirmModal, setConfirmModal] = useState({ 
    show: false, 
    title: '', 
    message: '', 
    onConfirm: null,
    isDestructive: false 
  });

  // Initial load
  useEffect(() => {
    if (!user) return;
    if (user.role !== 'admin') {
      toast.error('Access Denied');
      navigate('/');
      return;
    }
    fetchAllData();
  }, [user]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [stRes, usRes, lsRes, rpRes, msgRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/admin/listings'),
        api.get('/admin/reports'),
        api.get('/admin/messages'),
      ]);
      setStats(stRes.data);
      setUsers(usRes.data);
      setListings(lsRes.data);
      setReports(rpRes.data);
      setMessages(msgRes.data);
    } catch (err) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  // User Actions
  const handleSuspend = async (uid) => {
    try {
      const { data } = await api.put(`/admin/users/${uid}/suspend`);
      setUsers(users.map(u => u._id === uid ? data.user : u));
      toast.success(data.message);
    } catch (e) { toast.error('Action failed'); }
  };

  const handlePromote = async (uid) => {
    setConfirmModal({
      show: true,
      title: 'Promote to Admin?',
      message: 'This will grant full administrative access to this user. This action is permanent.',
      isDestructive: false,
      onConfirm: async () => {
        try {
          const { data } = await api.put(`/admin/users/${uid}/promote`);
          setUsers(users.map(u => u._id === uid ? data.user : u));
          toast.success(data.message);
        } catch (e) { toast.error('Action failed'); }
        setConfirmModal(prev => ({ ...prev, show: false }));
      }
    });
  };

  const handleDeleteUser = async (uid) => {
    setConfirmModal({
      show: true,
      title: 'Eradicate User Account?',
      message: 'WARNING: This will permanently delete the user and ALL their associated listings. This cannot be undone.',
      isDestructive: true,
      onConfirm: async () => {
        try {
          await api.delete(`/admin/users/${uid}`);
          setUsers(users.filter(u => u._id !== uid));
          toast.success('User eradicated');
          fetchAllData();
        } catch (e) { toast.error('Action failed'); }
        setConfirmModal(prev => ({ ...prev, show: false }));
      }
    });
  };

  // Listing Actions
  const handleToggleFeatured = async (lid) => {
    try {
      const { data } = await api.put(`/admin/listings/${lid}/featured`);
      setListings(listings.map(l => l._id === lid ? data.listing : l));
      toast.success('Listing updated');
    } catch (e) { toast.error('Action failed'); }
  };

  const handleDeleteListing = async (lid) => {
    setConfirmModal({
      show: true,
      title: 'Delete Listing?',
      message: 'This property listing will be permanently removed from the platform.',
      isDestructive: true,
      onConfirm: async () => {
        try {
          await api.delete(`/admin/listings/${lid}`);
          setListings(listings.filter(l => l._id !== lid));
          toast.success('Listing deleted');
          fetchAllData();
        } catch (e) { toast.error('Action failed'); }
        setConfirmModal(prev => ({ ...prev, show: false }));
      }
    });
  };

  // Report Actions
  const handleResolveReport = async (rid) => {
    try {
      await api.delete(`/admin/reports/${rid}`);
      setReports(reports.filter(r => r._id !== rid));
      toast.success('Report resolved');
      fetchAllData();
    } catch (e) { toast.error('Action failed'); }
  };

  // Message Actions
  const handleToggleRead = async (mid) => {
    try {
      const { data } = await api.patch(`/admin/messages/${mid}/read`);
      setMessages(messages.map(m => m._id === mid ? data : m));
      // No toast needed for simple toggle
    } catch (e) { toast.error('Action failed'); }
  };

  const handleDeleteMessage = async (mid) => {
    setConfirmModal({
      show: true,
      title: 'Delete Message?',
      message: 'This inquiry will be permanently removed from your inbox.',
      isDestructive: true,
      onConfirm: async () => {
        try {
          await api.delete(`/admin/messages/${mid}`);
          setMessages(messages.filter(m => m._id !== mid));
          toast.success('Message deleted');
          fetchAllData();
        } catch (e) { toast.error('Action failed'); }
        setConfirmModal(prev => ({ ...prev, show: false }));
      }
    });
  };

  if(!user || user.role !== 'admin') return null;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--surface)' }}>
      <Navbar />

      <section style={{ paddingTop: '100px', flex: 1, paddingBottom: '4rem', position: 'relative' }}>
        <BlobBackground variant="subtle" />
        <div className="container" style={{ position: 'relative', zIndex: 1, maxWidth: '1200px' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <div>
              <h1 className="display-sm" style={{ fontFamily: 'var(--font-headline)', color: 'var(--primary)', marginBottom: '0.5rem' }}>
                Admin Control Center
              </h1>
              <p style={{ color: 'var(--on-surface-variant)' }}>Monitor, moderate, and manage TempHome operations.</p>
            </div>
            <button onClick={fetchAllData} className="btn" style={{
              background: 'var(--surface-container)', color: 'var(--on-surface)', border: '1px solid var(--outline)',
              padding: '0.6rem 1rem', display: 'flex', gap: '0.5rem', alignItems: 'center', borderRadius: 'var(--radius-full)'
            }}>
              <span className="material-symbols-rounded" style={{ fontSize: '18px' }}>refresh</span>
              Refresh Data
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '2rem' }}>
            {/* Sidebar Tabs */}
            <div style={{
              background: 'var(--surface-container-low)', padding: '1rem', borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--glass-border)',
              boxShadow: 'var(--shadow-ambient)', display: 'flex', flexDirection: 'column', gap: '0.5rem',
              height: 'fit-content', position: 'sticky', top: '100px'
            }}>
              {[
                { id: 'dashboard', label: 'Dashboard', icon: 'monitoring' },
                { id: 'users', label: 'Users', icon: 'group' },
                { id: 'listings', label: 'Listings', icon: 'real_estate_agent' },
                { id: 'reports', label: 'Reports', icon: 'flag' },
                { id: 'messages', label: 'Messages', icon: 'mail', badge: stats?.unreadMessages },
              ].map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.75rem',
                    padding: '0.85rem 1rem', border: 'none', background: activeTab === tab.id ? 'rgba(106, 28, 246, 0.08)' : 'transparent',
                    color: activeTab === tab.id ? 'var(--primary)' : 'var(--on-surface-variant)',
                    fontWeight: activeTab === tab.id ? 700 : 500,
                    borderRadius: 'var(--radius-md)', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s',
                  }}>
                  <span className={`material-symbols-rounded ${activeTab === tab.id ? 'icon-filled' : ''}`}>{tab.icon}</span>
                  <span style={{ flex: 1 }}>{tab.label}</span>
                  {tab.badge > 0 && <span style={{ background: '#ef4444', color: 'white', fontSize: '0.65rem', padding: '0.1rem 0.4rem', borderRadius: '1rem', fontWeight: 800 }}>{tab.badge}</span>}
                </button>
              ))}
            </div>

            {/* Content Area */}
            <div style={CARD_STYLE}>
              {loading ? (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                  <span className="material-symbols-rounded" style={{ fontSize: '48px', color: 'var(--primary)', animation: 'spin 1s linear infinite' }}>progress_activity</span>
                </div>
              ) : (
                <>
                  {/* Dashboard Tab */}
                  {activeTab === 'dashboard' && stats && (
                    <div className="fade-in">
                      <h2 className="title-lg" style={{ marginBottom: '1.5rem', fontFamily: 'var(--font-headline)' }}>System Overview</h2>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                        {[
                          { label: 'Total Users', value: stats.totalUsers, icon: 'group', color: '#3b82f6' },
                          { label: 'Total Landlords', value: stats.totalLandlords, icon: 'assignment_ind', color: '#10b981' },
                          { label: 'Total Listings', value: stats.totalListings, icon: 'apartment', color: '#8b5cf6' },
                          { label: 'Open Reports', value: stats.totalReports, icon: 'flag', color: '#ef4444' },
                          { label: 'Unread Messages', value: stats.unreadMessages, icon: 'mail', color: '#f59e0b' },
                        ].map((s, i) => (
                          <div key={i} style={{ padding: '1.5rem', border: `1px solid ${s.color}30`, background: `${s.color}08`, borderRadius: 'var(--radius-lg)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: s.color, marginBottom: '0.5rem' }}>
                              <span className="material-symbols-rounded icon-filled" style={{ fontSize: '20px' }}>{s.icon}</span>
                              <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{s.label}</span>
                            </div>
                            <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--on-surface)', fontFamily: 'var(--font-headline)' }}>
                              {s.value}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Users Tab */}
                  {activeTab === 'users' && (
                    <div className="fade-in">
                        <h2 className="title-lg" style={{ marginBottom: '1.5rem', fontFamily: 'var(--font-headline)' }}>User Management</h2>
                        <div style={{ overflowX: 'auto' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                            <thead>
                              <tr style={{ background: 'var(--surface-container-low)', color: 'var(--on-surface-variant)' }}>
                                <th style={thStyle}>Name</th>
                                <th style={thStyle}>Email</th>
                                <th style={thStyle}>Role</th>
                                <th style={thStyle}>Status</th>
                                <th style={thStyle}>Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {users.map(u => (
                                <tr key={u._id} style={{ borderBottom: '1px solid var(--surface-container)' }}>
                                  <td style={tdStyle}><strong>{u.name}</strong></td>
                                  <td style={tdStyle}>{u.email}</td>
                                  <td style={tdStyle}>
                                    <span style={{ padding: '0.2rem 0.6rem', borderRadius: '1rem', fontSize: '0.8rem', fontWeight: 600, background: u.role === 'admin' ? '#8b5cf620' : u.role === 'landlord' ? '#10b98120' : 'var(--surface-container-lowest)', color: u.role === 'admin' ? '#8b5cf6' : u.role === 'landlord' ? '#10b981' : 'var(--on-surface-variant)' }}>
                                      {u.role.toUpperCase()}
                                    </span>
                                  </td>
                                  <td style={tdStyle}>
                                    <span style={{ color: u.status === 'suspended' ? '#ef4444' : '#10b981', fontWeight: 600 }}>
                                      {u.status === 'suspended' ? 'Suspended' : 'Active'}
                                    </span>
                                  </td>
                                  <td style={tdStyle}>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                      <button onClick={() => handlePromote(u._id)} disabled={u.role === 'admin'} className="btn" style={{ padding: '0.4rem', border: '1px solid var(--outline)', background: 'var(--surface-container-low)', cursor: 'pointer', borderRadius: '4px', opacity: u.role === 'admin' ? 0.3 : 1 }} title="Promote to Admin">
                                        <span className="material-symbols-rounded" style={{ fontSize: '18px', color: 'var(--primary)' }}>shield_person</span>
                                      </button>
                                      <button onClick={() => handleSuspend(u._id)} disabled={u.role === 'admin'} className="btn" style={{ padding: '0.4rem', border: '1px solid var(--outline)', background: 'var(--surface-container-low)', cursor: 'pointer', borderRadius: '4px', opacity: u.role === 'admin' ? 0.3 : 1 }} title={u.status === 'suspended' ? 'Reactivate' : 'Suspend'}>
                                        <span className="material-symbols-rounded" style={{ fontSize: '18px', color: '#f59e0b' }}>{u.status === 'suspended' ? 'lock_open' : 'lock'}</span>
                                      </button>
                                      <button onClick={() => handleDeleteUser(u._id)} disabled={u.role === 'admin'} className="btn" style={{ padding: '0.4rem', border: '1px solid #ef444450', background: '#ef444410', cursor: 'pointer', borderRadius: '4px', opacity: u.role === 'admin' ? 0.3 : 1 }} title="Delete everything">
                                        <span className="material-symbols-rounded" style={{ fontSize: '18px', color: '#ef4444' }}>delete_forever</span>
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                    </div>
                  )}

                  {/* Listings Tab */}
                  {activeTab === 'listings' && (
                    <div className="fade-in">
                      <h2 className="title-lg" style={{ marginBottom: '1.5rem', fontFamily: 'var(--font-headline)' }}>Boarding Moderation</h2>
                      <div style={{ overflowX: 'auto' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                            <thead>
                              <tr style={{ background: 'var(--surface-container-low)', color: 'var(--on-surface-variant)' }}>
                                <th style={thStyle}>Property Title</th>
                                <th style={thStyle}>Owner Email</th>
                                <th style={thStyle}>Price</th>
                                <th style={thStyle}>Featured</th>
                                <th style={thStyle}>Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {listings.map(l => (
                                <tr key={l._id} style={{ borderBottom: '1px solid var(--surface-container)' }}>
                                  <td style={{ ...tdStyle, maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    <a href={`/listing/${l._id}`} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>{l.title}</a>
                                  </td>
                                  <td style={tdStyle}>{l.owner?.email || 'Unknown'}</td>
                                  <td style={tdStyle}>
                                    <CurrencyPrice price={l.price} priceUnit={l.priceUnit} />
                                  </td>
                                  <td style={tdStyle}>
                                    <button onClick={() => handleToggleFeatured(l._id)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                                      <span className={`material-symbols-rounded ${l.featured ? 'icon-filled' : ''}`} style={{ color: l.featured ? '#f59e0b' : 'var(--outline)' }}>star</span>
                                    </button>
                                  </td>
                                  <td style={tdStyle}>
                                    <button onClick={() => handleDeleteListing(l._id)} className="btn" style={{ padding: '0.4rem', border: '1px solid #ef444450', background: '#ef444410', cursor: 'pointer', borderRadius: '4px' }} title="Delete Listing">
                                        <span className="material-symbols-rounded" style={{ fontSize: '18px', color: '#ef4444' }}>delete</span>
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                      </div>
                    </div>
                  )}

                  {/* Reports Tab */}
                  {activeTab === 'reports' && (
                    <div className="fade-in">
                      <h2 className="title-lg" style={{ marginBottom: '1.5rem', fontFamily: 'var(--font-headline)' }}>Ticketing & Reports</h2>
                      {reports.length === 0 ? (
                        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--outline)' }}>
                          <span className="material-symbols-rounded" style={{ fontSize: '48px', marginBottom: '1rem' }}>check_circle</span>
                          <p>All clear! No open reports.</p>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                          {reports.map(r => (
                            <div key={r._id} style={{ border: '1px solid #ef444450', background: '#ef444408', borderRadius: 'var(--radius-md)', padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                              <div>
                                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                  <span style={{ background: '#ef4444', color: 'white', padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700 }}>{r.reason}</span>
                                  <span style={{ background: 'var(--surface-container-low)', border: '1px solid var(--outline)', padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600 }}>Target: {r.targetType}</span>
                                </div>
                                <p style={{ color: 'var(--on-surface)', fontSize: '0.9rem', marginBottom: '1rem', lineHeight: 1.6 }}>{r.description}</p>
                                <p style={{ fontSize: '0.8rem', color: 'var(--on-surface-variant)' }}>
                                  Reported by: <strong>{r.reporter?.email || 'Unknown'}</strong> on {new Date(r.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                              <button onClick={() => handleResolveReport(r._id)} className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                                Resolve / Dismiss
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Messages Tab */}
                  {activeTab === 'messages' && (
                    <div className="fade-in">
                      <h2 className="title-lg" style={{ marginBottom: '1.5rem', fontFamily: 'var(--font-headline)' }}>Contact Inquiries</h2>
                      {messages.length === 0 ? (
                        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--outline)' }}>
                          <span className="material-symbols-rounded" style={{ fontSize: '48px', marginBottom: '1rem' }}>inbox</span>
                          <p>Inbox is empty.</p>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                          {messages.map(m => (
                            <div key={m._id} style={{ 
                                border: '1px solid var(--glass-border)', 
                                background: m.status === 'unread' ? 'rgba(106, 28, 246, 0.03)' : 'var(--surface-container-low)', 
                                borderRadius: 'var(--radius-lg)', padding: '1.5rem', 
                                position: 'relative', transition: 'all 0.2s'
                            }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                <div>
                                    <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--on-surface)', marginBottom: '0.2rem' }}>{m.name}</h3>
                                    <p style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>{m.email}</p>
                                </div>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button onClick={() => handleToggleRead(m._id)} title={m.status === 'unread' ? 'Mark as read' : 'Mark as unread'}
                                        style={{ height: '32px', width: '32px', background: 'var(--surface-container)', borderRadius: '50%', color: m.status === 'unread' ? 'var(--primary)' : 'var(--outline)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--glass-border)' }}>
                                        <span className={`material-symbols-rounded ${m.status === 'unread' ? 'icon-filled' : ''}`}>{m.status === 'unread' ? 'mark_email_unread' : 'mark_email_read'}</span>
                                    </button>
                                    <button onClick={() => handleDeleteMessage(m._id)} title="Delete message"
                                        style={{ height: '32px', width: '32px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '50%', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                                        <span className="material-symbols-rounded">delete</span>
                                    </button>
                                </div>
                              </div>
                              <p style={{ color: 'var(--on-surface-variant)', fontSize: '0.9rem', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{m.message}</p>
                              <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.75rem', color: 'var(--outline)' }}>{new Date(m.createdAt).toLocaleString()}</span>
                                {m.status === 'unread' && <span className="chip" style={{ background: '#ef444420', color: '#ef4444', fontSize: '0.65rem', padding: '0.1rem 0.5rem' }}>New Message</span>}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />

      {/* Premium Deletion Confirmation Modal */}
      <AnimatePresence>
        {confirmModal.show && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setConfirmModal(prev => ({ ...prev, show: false }))}
              style={{ position: 'absolute', inset: 0, background: 'rgba(5, 5, 5, 0.85)', backdropFilter: 'blur(12px)' }} 
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="glass-v3-3d"
              style={{ 
                maxWidth: '450px', width: '100%', padding: '2.5rem', 
                position: 'relative', zIndex: 1,
                borderTop: confirmModal.isDestructive ? '1.5px solid rgba(239, 68, 68, 0.5)' : '1.5px solid var(--primary)',
                boxShadow: confirmModal.isDestructive ? '0 0 50px rgba(239, 68, 68, 0.2)' : '0 0 50px rgba(139, 92, 246, 0.2)'
              }}
            >
              <div style={{ textAlign: 'center' }}>
                <div style={{ 
                  width: '64px', height: '64px', borderRadius: '50%', background: confirmModal.isDestructive ? 'rgba(239, 68, 68, 0.1)' : 'rgba(106, 28, 246, 0.1)',
                  margin: '0 auto 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: confirmModal.isDestructive ? '1px solid rgba(239, 68, 68, 0.2)' : '1px solid rgba(139, 92, 246, 0.2)'
                }}>
                  <span className="material-symbols-rounded" style={{ fontSize: '32px', color: confirmModal.isDestructive ? '#ef4444' : 'var(--primary)' }}>
                    {confirmModal.isDestructive ? 'delete_forever' : 'priority_high'}
                  </span>
                </div>
                <h2 className="title-md" style={{ marginBottom: '0.75rem', fontFamily: 'var(--font-headline)' }}>{confirmModal.title}</h2>
                <p style={{ color: 'var(--on-surface-variant)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '2rem' }}>{confirmModal.message}</p>
                
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button 
                    onClick={() => setConfirmModal(prev => ({ ...prev, show: false }))}
                    className="btn" 
                    style={{ flex: 1, background: 'var(--surface-container-low)', color: 'var(--on-surface-variant)', border: '1px solid var(--glass-border)' }}
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={confirmModal.onConfirm}
                    className="btn" 
                    style={{ 
                      flex: 1, 
                      background: confirmModal.isDestructive ? 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)' : 'var(--gradient-hero)', 
                      color: 'white',
                      boxShadow: confirmModal.isDestructive ? '0 8px 32px rgba(239, 68, 68, 0.3)' : 'var(--shadow-primary-glow)'
                    }}
                  >
                    Confirm
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style>{`
        .fade-in { animation: fadeIn 0.3s ease; }
        @keyframes fadeIn { from { opacity:0; transform: translateY(5px); } to { opacity:1; transform: translateY(0); } }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
      `}</style>
    </div>
  );
}

const thStyle = { textAlign: 'left', padding: '1rem', fontWeight: '600', borderBottom: '2px solid var(--outline)' };
const tdStyle = { padding: '1rem' };
const CARD_STYLE = {
  background: 'var(--surface-container)',
  borderRadius: 'var(--radius-xl)',
  padding: '2.5rem',
  border: '1px solid var(--glass-border)',
  boxShadow: 'var(--shadow-ambient)',
  minHeight: '600px',
  position: 'relative',
  overflow: 'hidden'
};
