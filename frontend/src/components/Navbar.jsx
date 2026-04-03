import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { CURRENCY_SYMBOLS } from '../utils/currency';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [currencyMenuOpen, setCurrencyMenuOpen] = useState(false);
  const [updatingCurrency, setUpdatingCurrency] = useState(false);

  const { user, logout, updateUser } = useAuth();
  const [guestCurrency, setGuestCurrency] = useState('LKR');
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    const handleClickOutside = (e) => {
      if (!e.target.closest('.currency-dropdown-container')) setCurrencyMenuOpen(false);
      if (!e.target.closest('.user-menu-container')) setUserMenuOpen(false);
    };
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('mousedown', handleClickOutside);

    // Initial fetch and polling for notifications
    if (user) {
      fetchUnreadCount();
      const interval = setInterval(fetchUnreadCount, 30000); // 30s polling
      return () => {
        clearInterval(interval);
        window.removeEventListener('scroll', handleScroll);
        window.removeEventListener('mousedown', handleClickOutside);
      };
    }

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousedown', handleClickOutside);
    };
  }, [user?._id]);

  const fetchUnreadCount = async () => {
    try {
      if (user?.role === 'admin') {
        const { data } = await api.get('/admin/unread-count');
        setUnreadCount(data); // Object: { unreadMessages, openReports, total }
      } else {
        const { data } = await api.get('/applications/unread-count');
        setUnreadCount(data.count); // Number
      }
    } catch (err) {
      console.error('Failed to fetch unread count');
    }
  };

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
    navigate('/login');
  };

  const handleCurrencyChange = async (newCurrency) => {
    if (!user) {
      setGuestCurrency(newCurrency);
      localStorage.setItem('ae_guest_currency', newCurrency);
      setCurrencyMenuOpen(false);
      return;
    }

    setUpdatingCurrency(true);
    try {
      const { data } = await api.put('/users/profile', { preferredCurrency: newCurrency });
      updateUser(data);
      setCurrencyMenuOpen(false);
    } catch (err) {
      console.error('Failed to update currency:', err);
    } finally {
      setUpdatingCurrency(false);
    }
  };

  const navLinks = [
    { path: '/concierge', label: 'Virtual Assistant', icon: 'auto_awesome' },
    { path: '/', label: 'Explore', icon: 'explore' },
    { path: '/saved', label: 'My Saved', icon: 'favorite' },
    ...(user && user.role !== 'admin' ? [{ path: '/applications', label: 'My Requests', icon: 'chat_bubble' }] : []),
    { path: '/support', label: 'Support', icon: 'support_agent' },
    ...(user && user.role === 'landlord' ? [{ path: '/manage-listings', label: 'Manage Hub', icon: 'dashboard' }] : []),
    ...(user && user.role === 'admin' ? [
      { path: '/admin', label: 'Admin Center', icon: 'shield_person' },
      { path: '/admin/messages', label: 'Messages', icon: 'mail' }
    ] : []),
  ];

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
      padding: '0 2rem',
      transition: 'all 0.3s ease',
      background: scrolled || mobileMenuOpen ? 'var(--glass-bg)' : 'transparent',
      backdropFilter: scrolled || mobileMenuOpen ? 'var(--glass-blur)' : 'none',
      WebkitBackdropFilter: scrolled || mobileMenuOpen ? 'var(--glass-blur)' : 'none',
      borderBottom: scrolled || mobileMenuOpen ? '1px solid var(--glass-border)' : 'none',
      boxShadow: scrolled || mobileMenuOpen ? 'var(--shadow-ambient)' : 'none',
    }}>
      <div style={{
        maxWidth: '1440px', margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: '1fr auto 1fr',
        alignItems: 'center',
        height: '72px',
        padding: '0 1rem'
      }}>
        {/* Left Side: Logo (Hug left) */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start' }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', textDecoration: 'none' }}>
            <img src="/android-chrome-192x192.png" alt="TempHome logo" style={{ width: '40px', height: '40px', borderRadius: '12px', objectFit: 'cover' }} />
            <span style={{
              fontFamily: 'var(--font-headline)', fontWeight: 800, fontSize: '1.2rem',
              background: 'var(--gradient-hero)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              whiteSpace: 'nowrap'
            }}>
              TempHome
            </span>
          </Link>
        </div>

        {/* Center: Desktop Nav Links (Balanced in middle) */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.1rem',
          justifyContent: 'center',
          padding: '0 1rem'
        }} className="hide-on-mobile">
          {navLinks.map(({ path, label, icon }) => (
            <Link key={path} to={path} className="btn btn-ghost" style={{
              color: isActive(path) ? 'var(--primary)' : 'var(--on-surface-variant)',
              background: isActive(path) ? 'rgba(106,28,246,0.08)' : 'transparent',
              borderRadius: 'var(--radius-full)',
              display: 'flex', alignItems: 'center', gap: '0.35rem',
              padding: '0.45rem 0.65rem', fontSize: '0.75rem', fontWeight: 600,
              whiteSpace: 'nowrap',
              transition: 'all 0.2s ease',
              position: 'relative'
            }}>
              <span className="material-symbols-rounded" style={{ fontSize: '18px' }}>{icon}</span>
              {label}
              {((label === 'My Requests' && unreadCount > 0) || 
                (label === 'Admin Center' && unreadCount?.openReports > 0) ||
                (label === 'Messages' && unreadCount?.unreadMessages > 0)) && (
                <span style={{
                  position: 'absolute', top: '2px', right: '2px',
                  width: '8px', height: '8px', background: 'var(--error)',
                  borderRadius: '50%', border: '2px solid var(--surface-container-low)',
                  boxShadow: '0 0 10px var(--error)',
                  animation: 'pulse-red 2s infinite'
                }} />
              )}
            </Link>
          ))}
        </div>

        {/* Right Side: Actions (Hug right) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', justifyContent: 'flex-end' }}>

          {/* Currency Selector */}
          <div className="nav-currency-wrapper hide-on-mobile currency-dropdown-container"
            onClick={() => !updatingCurrency && setCurrencyMenuOpen(!currencyMenuOpen)}
            style={{ opacity: updatingCurrency ? 0.6 : 1 }}>
            <span className="material-symbols-rounded nav-currency-icon">payments</span>
            <span className="nav-currency-text">{user?.preferredCurrency || guestCurrency}</span>
            <span className="material-symbols-rounded nav-currency-chevron"
              style={{ transform: currencyMenuOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.3s ease' }}>
              expand_more
            </span>

            {currencyMenuOpen && (
              <div className="nav-dropdown glass-v3-3d">
                {[
                  { code: 'LKR', label: 'Sri Lankan Rupee', symbol: 'Rs.', flag: '🇱🇰' },
                  { code: 'USD', label: 'US Dollar', symbol: '$', flag: '🇺🇸' },
                  { code: 'GBP', label: 'British Pound', symbol: '£', flag: '🇬🇧' },
                  { code: 'EUR', label: 'Euro', symbol: '€', flag: '🇪🇺' }
                ].map((curr) => (
                  <div
                    key={curr.code}
                    className={`nav-dropdown-item ${(user?.preferredCurrency || guestCurrency) === curr.code ? 'active' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCurrencyChange(curr.code);
                    }}
                  >
                    <span style={{ fontSize: '1.2rem' }}>{curr.flag}</span>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: '0.85rem', fontWeight: 700, margin: 0 }}>{curr.code}</p>
                      <p style={{ fontSize: '0.7rem', color: 'var(--outline)', margin: 0 }}>{curr.label}</p>
                    </div>
                    <span style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '0.9rem' }}>{curr.symbol}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {user ? (
            <>
              {user.role === 'landlord' && (
                <Link to="/add-listing" className="btn btn-primary btn-sm hide-on-mobile">
                  <span className="material-symbols-rounded" style={{ fontSize: '16px' }}>add</span>
                  List Space
                </Link>
              )}
              <div style={{ position: 'relative' }} className="hide-on-mobile user-menu-container">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                    padding: '0.4rem 0.75rem 0.4rem 0.4rem',
                    borderRadius: 'var(--radius-full)',
                    background: 'rgba(106,28,246,0.08)',
                    border: '1px solid var(--glass-border)',
                    cursor: 'pointer',
                  }}>
                  <div style={{
                    width: '28px', height: '28px',
                    background: 'var(--gradient-hero)',
                    borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'white', fontWeight: 700, fontSize: '0.75rem',
                  }}>
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--on-surface)' }}>
                    {user.name?.split(' ')[0]}
                  </span>
                  <span className="material-symbols-rounded" style={{ fontSize: '16px', color: 'var(--outline)' }}>expand_more</span>
                </button>
                {userMenuOpen && (
                  <div style={{
                    position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                    background: 'var(--surface-container-lowest)', borderRadius: 'var(--radius-md)',
                    boxShadow: 'var(--shadow-ambient)',
                    border: '1px solid var(--glass-border)',
                    minWidth: '160px', overflow: 'hidden', zIndex: 100,
                  }}>
                    <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--glass-border)' }}>
                      <p style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--on-surface)' }}>{user.name}</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--outline)', textTransform: 'capitalize' }}>{user.role}</p>
                    </div>
                    <Link to="/profile" onClick={() => setUserMenuOpen(false)} style={{
                      padding: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem',
                      color: 'var(--on-surface)', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 600,
                      transition: 'background 0.2s',
                    }} onMouseOver={(e) => e.target.style.background = 'var(--surface-container)'} onMouseOut={(e) => e.target.style.background = 'transparent'}>
                      <span className="material-symbols-rounded" style={{ fontSize: '20px' }}>account_circle</span>
                      My Profile
                    </Link>
                    <button onClick={handleLogout} style={{
                      width: '100%', padding: '1rem', textAlign: 'left',
                      display: 'flex', alignItems: 'center', gap: '0.75rem',
                      color: 'var(--error)', fontSize: '0.875rem', fontWeight: 600,
                      cursor: 'pointer', background: 'transparent', border: 'none',
                      transition: 'background 0.2s',
                    }} onMouseOver={(e) => e.target.style.background = 'rgba(180, 19, 64, 0.05)'} onMouseOut={(e) => e.target.style.background = 'transparent'}>
                      <span className="material-symbols-rounded" style={{ fontSize: '20px' }}>logout</span>
                      Sign out
                    </button>
                  </div>
                )}
              </div>
              <button className="mobile-only btn btn-ghost" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} style={{ padding: '0.5rem' }}>
                <span className="material-symbols-rounded" style={{ fontSize: '28px' }}>{mobileMenuOpen ? 'close' : 'menu'}</span>
              </button>
            </>
          ) : (
            <>
              <div className="hide-on-mobile" style={{ display: 'flex', gap: '0.75rem' }}>
                <Link to="/login" className="btn btn-ghost btn-sm">Sign In</Link>
                <Link to="/login?tab=register" className="btn btn-primary btn-sm">Get Started</Link>
              </div>
              <button className="mobile-only btn btn-ghost" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} style={{ padding: '0.5rem' }}>
                <span className="material-symbols-rounded" style={{ fontSize: '28px' }}>{mobileMenuOpen ? 'close' : 'menu'}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-only" style={{
          position: 'fixed', top: '72px', left: 0, right: 0, bottom: 0,
          background: 'var(--surface-container-lowest)', zIndex: 999, padding: '2rem',
          display: 'flex', flexDirection: 'column', gap: '1rem',
          animation: 'fade-up 0.3s ease'
        }}>
          {navLinks.map(({ path, label, icon }) => (
            <Link key={path} to={path} onClick={() => setMobileMenuOpen(false)} style={{
              display: 'flex', alignItems: 'center', gap: '1rem',
              padding: '1rem', borderRadius: 'var(--radius-md)',
              background: isActive(path) ? 'rgba(106,28,246,0.08)' : 'var(--surface-container-low)',
              color: isActive(path) ? 'var(--primary)' : 'var(--on-surface)',
              fontWeight: 600, fontSize: '1rem',
              position: 'relative'
            }}>
              <span className="material-symbols-rounded">{icon}</span>
              {label}
              {label === 'My Requests' && unreadCount > 0 && (
                <span style={{
                  position: 'absolute', top: '1rem', right: '1rem',
                  display: 'flex', alignItems: 'center', gap: '0.5rem',
                  background: 'var(--error)', color: 'white',
                  padding: '2px 8px', borderRadius: 'var(--radius-full)',
                  fontSize: '0.7rem', fontWeight: 800
                }}>
                  {unreadCount} NEW
                </span>
              )}
              {label === 'Admin Center' && unreadCount?.openReports > 0 && (
                <span style={{
                  position: 'absolute', top: '1rem', right: '1rem',
                  display: 'flex', alignItems: 'center', gap: '0.5rem',
                  background: 'var(--error)', color: 'white',
                  padding: '2px 8px', borderRadius: 'var(--radius-full)',
                  fontSize: '0.7rem', fontWeight: 800
                }}>
                  {unreadCount.openReports} REPORTS
                </span>
              )}
              {label === 'Messages' && unreadCount?.unreadMessages > 0 && (
                <span style={{
                  position: 'absolute', top: '1rem', right: '1rem',
                  display: 'flex', alignItems: 'center', gap: '0.5rem',
                  background: 'var(--primary)', color: 'white',
                  padding: '2px 8px', borderRadius: 'var(--radius-full)',
                  fontSize: '0.7rem', fontWeight: 800
                }}>
                  {unreadCount.unreadMessages} NEW
                </span>
              )}
            </Link>
          ))}
          {user && (
            <Link to="/profile" onClick={() => setMobileMenuOpen(false)} style={{
              display: 'flex', alignItems: 'center', gap: '1rem',
              padding: '1rem', borderRadius: 'var(--radius-md)',
              background: 'var(--surface-container-low)',
              color: 'var(--on-surface)',
              fontWeight: 600, fontSize: '1rem',
              border: '1px solid var(--glass-border)'
            }}>
              <span className="material-symbols-rounded">account_circle</span>
              My Profile
            </Link>
          )}

          {/* Mobile Currency Selector */}
          <div className="nav-currency-wrapper-mobile" style={{ opacity: updatingCurrency ? 0.6 : 1, flexDirection: 'column', alignItems: 'stretch', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span className="material-symbols-rounded" style={{ color: 'var(--primary)', fontSize: '24px' }}>payments</span>
              <p style={{ fontSize: '0.75rem', color: 'var(--outline)', fontWeight: 800, letterSpacing: '0.05em' }}>PREFERRED CURRENCY</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              {[
                { code: 'LKR', flag: '🇱🇰' },
                { code: 'USD', flag: '🇺🇸' },
                { code: 'GBP', flag: '🇬🇧' },
                { code: 'EUR', flag: '🇪🇺' }
              ].map((curr) => (
                <button
                  key={curr.code}
                  onClick={() => !updatingCurrency && handleCurrencyChange(curr.code)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                    padding: '0.75rem', borderRadius: 'var(--radius-md)',
                    background: (user?.preferredCurrency || guestCurrency) === curr.code ? 'var(--primary)' : 'rgba(106,28,246,0.05)',
                    color: (user?.preferredCurrency || guestCurrency) === curr.code ? 'white' : 'var(--on-surface)',
                    border: '1px solid var(--glass-border)',
                    fontWeight: 700, fontSize: '0.9rem',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <span style={{ fontSize: '1.2rem' }}>{curr.flag}</span>
                  {curr.code}
                </button>
              ))}
            </div>
          </div>
          <div style={{ marginTop: 'auto', paddingTop: '2rem', borderTop: '1px solid var(--glass-border)' }}>
            {user ? (
              <button onClick={handleLogout} style={{
                width: '100%', padding: '1rem', borderRadius: 'var(--radius-md)',
                background: 'rgba(180, 19, 64, 0.1)', color: 'var(--error)',
                display: 'flex', alignItems: 'center', gap: '1rem', fontWeight: 600
              }}>
                <span className="material-symbols-rounded">logout</span>
                Sign out
              </button>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>Sign In</Link>
                <Link to="/login?tab=register" onClick={() => setMobileMenuOpen(false)} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Get Started</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>

  );
}
