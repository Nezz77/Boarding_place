import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
    navigate('/login');
  };

  const navLinks = [
    { path: '/concierge', label: 'Virtual Assistant', icon: 'auto_awesome' },
    { path: '/', label: 'Explore', icon: 'explore' },
    { path: '/saved', label: 'My Saved', icon: 'favorite' },
    ...(user?.role === 'landlord' ? [{ path: '/manage-listings', label: 'Manage Hub', icon: 'dashboard' }] : []),
    { path: '/support', label: 'Support', icon: 'support_agent' },
    ...(user?.role === 'admin' ? [{ path: '/admin', label: 'Admin Center', icon: 'shield_person' }] : []),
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
        maxWidth: '1280px', margin: '0 auto',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        height: '72px',
      }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', textDecoration: 'none' }}>
          <img src="/android-chrome-192x192.png" alt="TempHome logo" style={{ width: '40px', height: '40px', borderRadius: '12px', objectFit: 'cover' }} />
          <span style={{
            fontFamily: 'var(--font-headline)', fontWeight: 800, fontSize: '1.1rem',
            background: 'var(--gradient-hero)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>
            TempHome
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }} className="hide-on-mobile">
          {navLinks.map(({ path, label, icon }) => (
            <Link key={path} to={path} className="btn btn-ghost" style={{
              color: isActive(path) ? 'var(--primary)' : 'var(--on-surface-variant)',
              background: isActive(path) ? 'rgba(106,28,246,0.08)' : 'transparent',
              borderRadius: 'var(--radius-full)',
              display: 'flex', alignItems: 'center', gap: '0.4rem',
              padding: '0.5rem 1rem', fontSize: '0.9rem', fontWeight: 500,
            }}>
              <span className="material-symbols-rounded" style={{ fontSize: '18px' }}>{icon}</span>
              {label}
            </Link>
          ))}
        </div>

        {/* Right side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {user ? (
            <>
              {user.role === 'landlord' && (
                <Link to="/add-listing" className="btn btn-primary btn-sm hide-on-mobile">
                  <span className="material-symbols-rounded" style={{ fontSize: '16px' }}>add</span>
                  List Space
                </Link>
              )}
              <div style={{ position: 'relative' }} className="hide-on-mobile">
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
              fontWeight: 600, fontSize: '1rem'
            }}>
              <span className="material-symbols-rounded">{icon}</span>
              {label}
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
