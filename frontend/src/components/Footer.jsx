import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer style={{
      background: 'linear-gradient(135deg, #1a0833 0%, #0d1f2d 100%)',
      color: 'rgba(255,255,255,0.7)',
      padding: '5rem 2rem 2.5rem',
      marginTop: 'auto',
    }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '3rem', marginBottom: '4rem' }} className="stack-on-mobile">
          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <img src="/android-chrome-192x192.png" alt="TempHome logo" style={{ width: '36px', height: '36px', borderRadius: '10px', objectFit: 'cover' }} />
              <span style={{ fontFamily: 'var(--font-headline)', fontWeight: 800, fontSize: '1.1rem', color: 'white' }}>
                TempHome
              </span>
            </div>
            <p style={{ fontSize: '0.875rem', lineHeight: 1.7, maxWidth: '240px' }}>
              Premium student boarding curated for high-performance minds.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
              {[
                { icon: 'language', link: 'https://futureteck.lk', title: 'Website' },
                { icon: 'mail', link: 'mailto:support@futureteck.lk', title: 'Email' },
                { icon: 'call', link: 'tel:+94722379561', title: 'Call Us' }
              ].map(item => (
                <a key={item.icon} href={item.link} target={item.icon === 'language' ? '_blank' : '_self'} rel="noreferrer" title={item.title} style={{
                  width: '36px', height: '36px',
                  background: 'rgba(255,255,255,0.08)',
                  borderRadius: '50%', border: '1px solid rgba(255,255,255,0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', transition: 'all 0.2s ease',
                  textDecoration: 'none'
                }}
                  onMouseOver={e => e.currentTarget.style.background = 'rgba(106,28,246,0.3)'}
                  onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
                >
                  <span className="material-symbols-rounded" style={{ color: 'white', fontSize: '16px' }}>{item.icon}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Explore */}
          <div>
            <h4 style={{ color: 'white', fontFamily: 'var(--font-headline)', fontSize: '0.9rem', marginBottom: '1.25rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              Explore
            </h4>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {[['/', 'Find Boarding'], ['/saved', 'My Saved'], ['/add-listing', 'List a Space'], ['/support', 'Support']].map(([to, label]) => (
                <li key={to}>
                  <Link to={to} style={{
                    fontSize: '0.875rem', transition: 'color 0.2s',
                    color: 'rgba(255,255,255,0.6)',
                  }}
                    onMouseOver={e => e.currentTarget.style.color = 'white'}
                    onMouseOut={e => e.currentTarget.style.color = 'rgba(255,255,255,0.6)'}
                  >{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 style={{ color: 'white', fontFamily: 'var(--font-headline)', fontSize: '0.9rem', marginBottom: '1.25rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              Legal
            </h4>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {['Terms of Service', 'Privacy Policy', 'Cookie Settings', 'Campus Map'].map(item => (
                <li key={item}>
                  <a href="#" style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.6)', transition: 'color 0.2s' }}
                    onMouseOver={e => e.currentTarget.style.color = 'white'}
                    onMouseOut={e => e.currentTarget.style.color = 'rgba(255,255,255,0.6)'}
                  >{item}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div style={{
          paddingTop: '2rem',
          borderTop: '1px solid rgba(255,255,255,0.08)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem',
        }} className="stack-on-mobile">
          <p style={{ fontSize: '0.8rem' }}>© 2026 All Right Reserved.<br></br>Developed By Futuretech | Fusion 5</p>
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            {['#6a1cf6', '#00647b', '#ad0086'].map((c, i) => (
              <div key={i} style={{ width: '8px', height: '8px', borderRadius: '50%', background: c, opacity: 0.6 }} />
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
