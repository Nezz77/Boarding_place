import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import toast from 'react-hot-toast';

export default function Applications() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [selectedApp, setSelectedApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [msgText, setMsgText] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const chatEndRef = useRef(null);
  const chatContainerRef = useRef(null);

  useEffect(() => {
    if (user?._id) {
      fetchApplications();
    } else if (user === null) {
      setLoading(false);
    }
  }, [user?._id, user?.role]);

  const fetchApplications = async () => {
    if (!user?._id) return;
    try {
      const endpoint = user.role === 'landlord' ? '/applications/landlord' : '/applications/mine';
      const { data } = await api.get(endpoint);
      setApplications(data);
      if (data.length > 0 && !selectedApp) {
        fetchApplicationDetails(data[0]._id, true);
      }
    } catch (err) {
      toast.error('Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  const fetchApplicationDetails = async (id, isInitial = false) => {
    try {
      const { data } = await api.get(`/applications/${id}`);
      setSelectedApp(data);
      scrollToBottom(isInitial);
      
      // Mark as read if unread
      const app = applications.find(a => a._id === id);
      if (app && ((user.role === 'landlord' && app.landlordHasUnread) || (user.role !== 'landlord' && app.studentHasUnread))) {
        await api.put(`/applications/${id}/read`);
        setApplications(prev => prev.map(a => a._id === id ? {
          ...a,
          landlordHasUnread: user.role === 'landlord' ? false : a.landlordHasUnread,
          studentHasUnread: user.role !== 'landlord' ? false : a.studentHasUnread
        } : a));
      }
    } catch (err) {
      toast.error('Failed to load request details');
    }
  };

  const scrollToBottom = (isInitial = false) => {
    setTimeout(() => {
      if (chatContainerRef.current) {
        chatContainerRef.current.scrollTo({
          top: chatContainerRef.current.scrollHeight,
          behavior: isInitial ? 'auto' : 'smooth'
        });
      }
    }, 100);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!msgText.trim() || sendingMsg) return;
    setSendingMsg(true);
    try {
      const { data } = await api.post(`/applications/${selectedApp._id}/chat`, { text: msgText });
      setSelectedApp(prev => ({
        ...prev,
        chat: [...prev.chat, data]
      }));
      setMsgText('');
      scrollToBottom();
    } catch (err) {
      toast.error('Failed to send message');
    } finally {
      setSendingMsg(false);
    }
  };

  const updateStatus = async (status) => {
    try {
      await api.put(`/applications/${selectedApp._id}/status`, { status });
      setSelectedApp(prev => ({ ...prev, status }));
      setApplications(prev => prev.map(a => a._id === selectedApp._id ? { ...a, status } : a));
      toast.success(`Request ${status}`);
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--on-surface-variant)' }}>Loading your requests...</p>
      </div>
      <Footer />
    </div>
  );

  if (!user) return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <span className="material-symbols-rounded" style={{ fontSize: '48px', color: 'var(--outline)', marginBottom: '1rem' }}>lock</span>
        <h2 className="headline-sm">Sign in to view requests</h2>
        <p style={{ color: 'var(--on-surface-variant)', marginBottom: '2rem' }}>You need to be logged in to manage your visit requests and messages.</p>
        <Link to="/login" className="btn btn-primary" style={{ textDecoration: 'none' }}>Sign In Now</Link>
      </div>
      <Footer />
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--surface-container-lowest)' }}>
      <Navbar />
      
      <main style={{ flex: 1, paddingTop: '80px', paddingBottom: '2rem' }}>
        <div className="container" style={{ height: 'calc(100vh - 120px)', display: 'grid', gridTemplateColumns: '320px 1fr', gap: '1rem', overflow: 'hidden' }}>
          
          {/* Sidebar */}
          <div className="glass-v3-3d" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-xl)' }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--glass-border)' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, fontFamily: 'var(--font-headline)' }}>Visit Requests</h2>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '0.75rem' }}>
              {(!applications || applications.length === 0) ? (
                <p style={{ padding: '1rem', textAlign: 'center', color: 'var(--outline)', fontSize: '0.9rem' }}>No requests yet.</p>
              ) : (
                applications.map(app => (
                  <div 
                    key={app?._id || Math.random()}
                    onClick={() => app?._id && fetchApplicationDetails(app._id)}
                    style={{
                      padding: '1rem',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      background: selectedApp?._id === app?._id ? 'var(--surface-container-high)' : 'transparent',
                      border: '1px solid',
                      borderColor: (selectedApp?._id === app?._id && app?._id) ? 'var(--primary-fixed-dim)' : 'transparent',
                      marginBottom: '0.5rem',
                      transition: 'all 0.2s'
                    }}
                  >
                    <p style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.25rem', color: 'var(--on-surface)' }}>{app?.listing?.title || '[Deleted Property]'}</p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--outline)', marginBottom: '0.5rem' }}>
                      {user?.role === 'landlord' ? `Student: ${app?.student?.name || 'Unknown User'}` : `Owner: ${app?.landlord?.name || 'Unknown Landlord'}`}
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative' }}>
                      <span className={`chip chip-${app?.status || 'pending'}`} style={{ fontSize: '0.7rem', padding: '0.2rem 0.6rem' }}>{app?.status || 'pending'}</span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--outline)' }}>{app?.createdAt ? new Date(app.createdAt).toLocaleDateString() : ''}</span>
                      
                      {((user.role === 'landlord' && app?.landlordHasUnread) || (user.role !== 'landlord' && app?.studentHasUnread)) && (
                        <span style={{
                          position: 'absolute', top: '-1.5rem', right: '-0.5rem',
                          width: '10px', height: '10px', background: 'var(--primary)',
                          borderRadius: '50%', boxShadow: '0 0 10px var(--primary)',
                          animation: 'pulse-glow 2s infinite'
                        }} />
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Main Chat Area */}
          <div className="glass-v3-3d" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-xl)', position: 'relative' }}>
            {selectedApp ? (
              <>
                {/* Header */}
                <div style={{ padding: '1.25rem 2rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)' }}>
                  <div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--primary)' }}>{selectedApp.listing?.title || '[Property Not Found]'}</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--outline)' }}>
                      Requested Visit: <span style={{ color: 'var(--on-surface)', fontWeight: 600 }}>{selectedApp.visitDate ? new Date(selectedApp.visitDate).toLocaleDateString() : 'N/A'} at {selectedApp.visitTime || 'TBD'}</span>
                    </p>
                  </div>
                  
                  {user?.role === 'landlord' && selectedApp.status === 'pending' && (
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button onClick={() => updateStatus('declined')} className="btn btn-secondary btn-sm" style={{ borderColor: 'var(--error)', color: 'var(--error)' }}>Decline</button>
                      <button onClick={() => updateStatus('approved')} className="btn btn-primary btn-sm">Approve Visit</button>
                    </div>
                  )}
                </div>

                {/* Messages */}
                <div ref={chatContainerRef} style={{ flex: 1, overflowY: 'auto', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {(selectedApp.chat || []).map((msg, idx) => {
                    const senderId = typeof msg?.sender === 'object' ? msg.sender?._id : msg?.sender;
                    const isMine = senderId === user?._id;
                    return (
                      <div key={idx} style={{ alignSelf: isMine ? 'flex-end' : 'flex-start', maxWidth: '70%', display: 'flex', flexDirection: 'column', alignItems: isMine ? 'flex-end' : 'flex-start' }}>
                        <div style={{
                          padding: '0.85rem 1.25rem',
                          borderRadius: isMine ? '1.25rem 1.25rem 0.25rem 1.25rem' : '1.25rem 1.25rem 1.25rem 0.25rem',
                          background: isMine ? 'var(--primary)' : 'var(--surface-container-high)',
                          color: isMine ? 'white' : 'var(--on-surface)',
                          boxShadow: 'var(--shadow-ambient)',
                          fontSize: '0.95rem',
                          lineHeight: 1.5
                        }}>
                          {msg?.text}
                        </div>
                        <span style={{ fontSize: '0.7rem', color: 'var(--outline)', marginTop: '0.3rem', padding: '0 0.5rem' }}>
                          {msg?.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                        </span>
                      </div>
                    );
                  })}
                  <div ref={chatEndRef} />
                </div>

                {/* Input Area */}
                <div style={{ padding: '1.5rem 2rem', background: 'rgba(0,0,0,0.1)', borderTop: '1px solid var(--glass-border)' }}>
                  <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '1rem' }}>
                    <input 
                      type="text" 
                      placeholder="Type a message..." 
                      className="input-field" 
                      style={{ flex: 1 }}
                      value={msgText}
                      onChange={e => setMsgText(e.target.value)}
                    />
                    <button type="submit" disabled={!msgText.trim() || sendingMsg} className="btn btn-primary">
                      <span className="material-symbols-rounded">send</span>
                    </button>
                  </form>
                </div>
              </>
            ) : (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--outline)' }}>
                Select a request to start the conversation
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
