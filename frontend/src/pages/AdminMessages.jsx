import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BlobBackground from '../components/BlobBackground';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminMessages() {
  const { user } = useAuth();
  const navigate = useNavigate();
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

  useEffect(() => {
    if (!user) return;
    if (user.role !== 'admin') {
      toast.error('Access Denied');
      navigate('/');
      return;
    }
    fetchMessages();
  }, [user]);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/messages');
      setMessages(data);
    } catch (err) {
      toast.error('Failed to load inquiries');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleRead = async (mid) => {
    try {
      const { data } = await api.patch(`/admin/messages/${mid}/read`);
      setMessages(messages.map(m => m._id === mid ? data : m));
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
        } catch (e) { toast.error('Action failed'); }
        setConfirmModal(prev => ({ ...prev, show: false }));
      }
    });
  };

  if(!user || user.role !== 'admin') return null;

  const unreadCount = messages.filter(m => m.status === 'unread').length;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--surface)' }}>
      <Navbar />

      <section style={{ paddingTop: '100px', flex: 1, paddingBottom: '4rem', position: 'relative' }}>
        <BlobBackground variant="subtle" />
        <div className="container" style={{ position: 'relative', zIndex: 1, maxWidth: '1000px' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2.5rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                <span className="material-symbols-rounded" style={{ color: 'var(--primary)', fontSize: '32px' }}>mail</span>
                <h1 className="headline-md" style={{ fontFamily: 'var(--font-headline)', color: 'var(--on-surface)' }}>
                  Contact Inquiries
                </h1>
              </div>
              <p style={{ color: 'var(--on-surface-variant)' }}>Total {messages.length} messages • {unreadCount} unread</p>
            </div>
            <button onClick={fetchMessages} className="btn" style={{
              background: 'var(--surface-container)', color: 'var(--on-surface)', border: '1px solid var(--outline-variant)',
              padding: '0.6rem 1.25rem', display: 'flex', gap: '0.5rem', alignItems: 'center', borderRadius: 'var(--radius-full)'
            }}>
              <span className="material-symbols-rounded" style={{ fontSize: '20px' }}>refresh</span>
              Refresh Inbox
            </button>
          </div>

          <div className="glass-v3-3d" style={{ padding: '2rem', minHeight: '600px' }}>
            {loading ? (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
                <span className="material-symbols-rounded" style={{ fontSize: '48px', color: 'var(--primary)', animation: 'spin 1s linear infinite' }}>progress_activity</span>
              </div>
            ) : messages.length === 0 ? (
              <div style={{ padding: '5rem 0', textAlign: 'center', color: 'var(--outline)' }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'var(--surface-container)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', border: '1px solid var(--glass-border)' }}>
                  <span className="material-symbols-rounded" style={{ fontSize: '40px' }}>inbox</span>
                </div>
                <h3 className="title-md">Inbox is Empty</h3>
                <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>No unread guest messages at the moment.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <AnimatePresence>
                  {messages.map((m, i) => (
                    <motion.div 
                      key={m._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      style={{ 
                        border: '1px solid var(--glass-border)', 
                        background: m.status === 'unread' ? 'rgba(106, 28, 246, 0.04)' : 'var(--surface-container-low)', 
                        borderRadius: 'var(--radius-lg)', padding: '1.75rem', 
                        position: 'relative', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        boxShadow: m.status === 'unread' ? '0 8px 32px rgba(106, 28, 246, 0.08)' : 'none'
                      }}
                      className="message-card"
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                          <div style={{ 
                            width: '48px', height: '48px', borderRadius: '12px', background: 'var(--primary)', 
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontFamily: 'var(--font-headline)', fontWeight: 800, color: 'white', fontSize: '1.2rem'
                          }}>
                            {m.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--on-surface)', marginBottom: '0.2rem' }}>{m.name}</h3>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600 }}>{m.email}</span>
                              <span style={{ color: 'var(--outline-variant)' }}>•</span>
                              <span style={{ fontSize: '0.8rem', color: 'var(--on-surface-variant)' }}>{new Date(m.createdAt).toLocaleString()}</span>
                            </div>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                          <button onClick={() => handleToggleRead(m._id)} title={m.status === 'unread' ? 'Mark as read' : 'Mark as unread'}
                            className="msg-action-btn"
                            style={{ 
                              height: '40px', width: '40px', background: 'var(--surface-container-high)', borderRadius: '10px', 
                              color: m.status === 'unread' ? 'var(--primary)' : 'var(--outline)', cursor: 'pointer', 
                              display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--glass-border)',
                              transition: 'all 0.2s'
                            }}>
                            <span className={`material-symbols-rounded ${m.status === 'unread' ? 'icon-filled' : ''}`} style={{ fontSize: '20px' }}>
                              {m.status === 'unread' ? 'mark_email_unread' : 'mark_email_read'}
                            </span>
                          </button>
                          <button onClick={() => handleDeleteMessage(m._id)} title="Delete message"
                            className="msg-action-btn-danger"
                            style={{ 
                              height: '40px', width: '40px', background: 'rgba(239, 68, 68, 0.08)', borderRadius: '10px', 
                              color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', 
                              border: '1px solid rgba(239, 68, 68, 0.15)', transition: 'all 0.2s'
                            }}>
                            <span className="material-symbols-rounded" style={{ fontSize: '20px' }}>delete</span>
                          </button>
                        </div>
                      </div>
                      
                      <div style={{ 
                        padding: '1.25rem', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-md)',
                        borderLeft: m.status === 'unread' ? '3px solid var(--primary)' : '1px solid var(--glass-border)'
                      }}>
                        <p style={{ color: 'var(--on-surface)', fontSize: '1rem', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{m.message}</p>
                      </div>

                      {m.status === 'unread' && (
                        <div style={{ 
                          position: 'absolute', top: '-8px', right: '-8px', 
                          background: 'var(--primary)', color: 'white', fontSize: '9px', fontWeight: 900,
                          padding: '4px 10px', borderRadius: '4px', letterSpacing: '0.05em', boxShadow: '0 4px 12px rgba(124, 58, 237, 0.3)'
                        }}>
                          NEW INQUIRY
                        </div>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer />

      {/* Confirmation Modal */}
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
                borderTop: '1.5px solid rgba(239, 68, 68, 0.5)',
                boxShadow: '0 0 50px rgba(239, 68, 68, 0.2)'
              }}
            >
              <div style={{ textAlign: 'center' }}>
                <div style={{ 
                  width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(239, 68, 68, 0.1)',
                  margin: '0 auto 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: '1px solid rgba(239, 68, 68, 0.2)'
                }}>
                  <span className="material-symbols-rounded" style={{ fontSize: '32px', color: '#ef4444' }}>delete_forever</span>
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
                      background: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)', 
                      color: 'white',
                      boxShadow: '0 8px 32px rgba(239, 68, 68, 0.3)'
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
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        .message-card:hover { transform: scale(1.01) translateY(-2px); border-color: var(--primary) !important; }
        .msg-action-btn:hover { background: var(--primary) !important; color: white !important; }
        .msg-action-btn-danger:hover { background: #ef4444 !important; color: white !important; }
      `}</style>
    </div>
  );
}
