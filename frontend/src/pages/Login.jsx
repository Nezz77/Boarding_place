import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BlobBackground from '../components/BlobBackground';
import toast from 'react-hot-toast';
import PremiumInput from '../components/PremiumInput';

export default function Login() {
  const { login, register, user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState(searchParams.get('tab') === 'register' ? 'register' : 'login');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [showPassword, setShowPassword] = useState(false);
  const [suspendedError, setSuspendedError] = useState(null);

  useEffect(() => { if (user) navigate('/'); }, [user]);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (suspendedError) setSuspendedError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    let result;
    if (tab === 'login') {
      result = await login(form.email, form.password);
    } else {
      if (!form.name) { toast.error('Name is required'); setLoading(false); return; }
      result = await register(form.name, form.email, form.password, form.role);
    }
    setLoading(false);
    if (result.success) {
      toast.success(tab === 'login' ? 'Welcome back! ✨' : 'Account created! 🎉');
      navigate('/');
    } else {
      if (result.suspended) {
        setSuspendedError(result.adminContact);
      } else {
        toast.error(result.message);
      }
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr',
    }} className="stack-on-mobile">
      {/* LEFT — brand hero */}
      <div style={{
        background: 'linear-gradient(135deg, #1a0833 0%, #3d0d8f 50%, #6a1cf6 100%)',
        display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
        padding: '4rem', position: 'relative', overflow: 'hidden',
      }} className="hide-on-mobile">
        <BlobBackground variant="hero" />
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', maxWidth: '400px' }}>
          <img src="/android-chrome-192x192.png" alt="TempHome logo" style={{ width: '80px', height: '80px', borderRadius: '16px', objectFit: 'cover', marginBottom: '2rem', display: 'inline-block' }} />
          <h1 className="display-md" style={{ color: 'white', marginBottom: '1rem', fontFamily: 'var(--font-headline)' }}>
            TempHome
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '1.1rem', lineHeight: 1.7, marginBottom: '3rem' }}>
            Your premium gateway to university boarding awaits.
          </p>
          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.5rem' }}>
            {[['500+', 'Listings'], ['12K+', 'Students'], ['98%', 'Satisfied']].map(([val, label]) => (
              <div key={label} style={{
                background: 'rgba(255,255,255,0.08)', borderRadius: 'var(--radius-lg)',
                padding: '1rem 0.5rem', backdropFilter: 'blur(8px)',
                border: '1px solid rgba(255,255,255,0.12)',
              }}>
                <p style={{ color: 'white', fontFamily: 'var(--font-headline)', fontWeight: 800, fontSize: '1.5rem' }}>{val}</p>
                <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT — form */}
      <div style={{
        display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
        background: 'transparent', position: 'relative', overflow: 'hidden',
        padding: '2.5rem',
      }} className="auth-card">
        <div style={{ padding: '3.5rem', width: '100%', maxWidth: '480px', position: 'relative', zIndex: 1 }} className="glass-v3-3d">
          <BlobBackground variant="subtle" />
        <div style={{ width: '100%', maxWidth: '420px', position: 'relative', zIndex: 1 }}>
          <h2 className="headline-md" style={{ marginBottom: '0.5rem', fontFamily: 'var(--font-headline)' }}>
            {tab === 'login' ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p style={{ color: 'var(--on-surface-variant)', marginBottom: '2rem', fontSize: '0.9rem' }}>
            {tab === 'login'
              ? 'Please enter your credentials to access the campus portal.'
              : 'Join thousands of students finding their perfect space.'}
          </p>

          {/* Tabs */}
          <div style={{
            display: 'flex', background: 'var(--surface-container)', borderRadius: 'var(--radius-full)',
            padding: '0.3rem', marginBottom: '2rem', width: '100%',
          }}>
            {['login', 'register'].map(t => (
              <button key={t} onClick={() => setTab(t)} style={{
                flex: 1, padding: '0.75rem 0.5rem', borderRadius: 'var(--radius-full)', fontWeight: 600,
                fontSize: '0.875rem', transition: 'all 0.2s ease', textTransform: 'capitalize',
                background: tab === t ? 'var(--surface-container-lowest)' : 'transparent',
                color: tab === t ? 'var(--primary)' : 'var(--outline)',
                boxShadow: tab === t ? 'var(--shadow-ambient)' : 'none',
                border: tab === t ? '1px solid var(--glass-border)' : 'none',
              }}>
                {t === 'login' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>
          
          {/* Suspended Alert */}
          {suspendedError && (
            <div style={{
              background: 'rgba(180, 19, 64, 0.12)',
              border: '1px solid rgba(180, 19, 64, 0.3)',
              borderRadius: 'var(--radius-lg)',
              padding: '1.25rem',
              marginBottom: '1.5rem',
              display: 'flex',
              gap: '1rem',
              animation: 'shake 0.4s ease-in-out'
            }}>
              <span className="material-symbols-rounded" style={{ color: 'var(--error)', fontSize: '24px' }}>report</span>
              <div>
                <p style={{ color: 'var(--on-surface)', fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.25rem' }}>Account Suspended</p>
                <p style={{ color: 'var(--on-surface-variant)', fontSize: '0.8rem', lineHeight: 1.5 }}>
                  Your access has been restricted. Please contact our administration team for further details:
                </p>
                <div style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <a href={`mailto:${suspendedError.email}`} style={{ color: 'var(--primary)', fontSize: '0.8rem', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span className="material-symbols-rounded" style={{ fontSize: '14px' }}>mail</span> {suspendedError.email}
                  </a>
                  <a href={`tel:${suspendedError.phone}`} style={{ color: 'var(--primary)', fontSize: '0.8rem', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span className="material-symbols-rounded" style={{ fontSize: '14px' }}>call</span> {suspendedError.phone}
                  </a>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {tab === 'register' && (
              <PremiumInput 
                label="Full Name" 
                name="name" 
                value={form.name} 
                onChange={handleChange} 
                placeholder="Your full name" 
                required 
                icon="badge"
              />
            )}

            <PremiumInput 
              label="Email Address" 
              name="email" 
              value={form.email} 
              onChange={handleChange} 
              type="email" 
              placeholder="you@university.edu" 
              required 
              icon="alternate_email"
            />

            <PremiumInput 
              label="Password" 
              name="password" 
              value={form.password} 
              onChange={handleChange}
              type={showPassword ? 'text' : 'password'}
              placeholder="Min. 6 characters" 
              required 
              icon="lock"
            >
              <button type="button" onClick={() => setShowPassword(!showPassword)} style={{
                background: 'none', border: 'none', cursor: 'pointer', padding: '0 1rem',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <span className="material-symbols-rounded" style={{ fontSize: '18px', color: 'var(--outline)' }}>
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </PremiumInput>

            {tab === 'login' && (
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <a href="#" style={{ fontWeight: 600, color: 'var(--primary)', textTransform: 'none', letterSpacing: 0, fontSize: '0.75rem', marginTop: '-0.5rem' }}>Forgot Password?</a>
              </div>
            )}

            {tab === 'register' && (
              <div>
                <label className="input-label">I am a</label>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  {['student', 'landlord'].map(r => (
                    <label key={r} style={{
                      flex: 1, display: 'flex', alignItems: 'center', gap: '0.6rem',
                      padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', cursor: 'pointer',
                      background: form.role === r ? 'rgba(106,28,246,0.08)' : 'var(--surface-container)',
                      border: `1px solid ${form.role === r ? 'rgba(106,28,246,0.3)' : 'transparent'}`,
                      transition: 'all 0.2s ease',
                    }}>
                      <input type="radio" name="role" value={r} checked={form.role === r}
                        onChange={handleChange} style={{ display: 'none' }} />
                      <span className="material-symbols-rounded icon-filled" style={{
                        fontSize: '18px', color: form.role === r ? 'var(--primary)' : 'var(--outline)',
                      }}>
                        {r === 'student' ? 'school' : 'apartment'}
                      </span>
                      <span style={{
                        fontWeight: 600, fontSize: '0.875rem', textTransform: 'capitalize',
                        color: form.role === r ? 'var(--primary)' : 'var(--on-surface-variant)'
                      }}>
                        {r}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn btn-primary" style={{
              width: '100%', justifyContent: 'center', padding: '1rem',
              opacity: loading ? 0.7 : 1, marginTop: '0.5rem',
            }}>
              {loading ? (
                <span className="material-symbols-rounded" style={{ animation: 'spin 1s linear infinite', fontSize: '18px' }}>progress_activity</span>
              ) : (
                <>
                  {tab === 'login' ? 'Sign In' : 'Create Account'}
                  <span className="material-symbols-rounded" style={{ fontSize: '18px' }}>arrow_forward</span>
                </>
              )}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--on-surface-variant)' }}>
            {tab === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button onClick={() => setTab(tab === 'login' ? 'register' : 'login')}
              style={{ color: 'var(--primary)', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.875rem' }}>
              {tab === 'login' ? 'Create Account' : 'Sign In'}
            </button>
          </p>
        </div>
      </div>
    </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        @media (max-width: 768px) {
          div[style*="gridTemplateColumns: '1fr 1fr'"] { grid-template-columns: 1fr; }
          div[style*="1a0833"] { display: none; }
        }
      `}</style>
    </div>
  );
}
