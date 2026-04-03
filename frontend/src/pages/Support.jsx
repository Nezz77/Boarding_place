import { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BlobBackground from '../components/BlobBackground';
import toast from 'react-hot-toast';
import api from '../api/axios';
import PremiumInput from '../components/PremiumInput';
import CustomSelect from '../components/CustomSelect';
import { useAuth } from '../context/AuthContext';

export default function Support() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('contact');
  const [submitting, setSubmitting] = useState(false);
  const [submittingContact, setSubmittingContact] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [reportForm, setReportForm] = useState({
    reason: '',
    targetId: '',
    description: ''
  });

  const extractId = (val) => {
    if (!val) return '';
    // If it's a URL like .../listing/ID, extract ID
    const match = val.match(/\/listing\/([a-f\d]{24})/i);
    return match ? match[1] : val.trim();
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setSubmittingContact(true);
    try {
      await api.post('/messages', {
        ...contactForm,
        userId: user?._id
      });
      toast.success('Thanks for reaching out! Our team will get back to you shortly.');
      setContactForm({ name: '', email: '', message: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message. Please try again.');
    } finally {
      setSubmittingContact(false);
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please sign in to submit a report'); return; }

    const tid = extractId(reportForm.targetId);
    if (!tid || tid.length !== 24) {
      toast.error('Please provide a valid Listing ID or URL');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/reports', {
        targetType: 'Listing',
        targetId: tid,
        targetUrl: reportForm.targetId, // Original input (URL or ID)
        reason: reportForm.reason,
        description: reportForm.description
      });
      toast.success('Report submitted. We will investigate this immediately.');
      setReportForm({ reason: '', targetId: '', description: '' });
      e.target.reset();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit report');
    } finally {
      setSubmitting(false);
    }
  };

  const faqs = [
    { q: 'How do I add a boarding place?', a: 'If you are registered as a Landlord, click the "List Space" button on the top right of the navigation bar, fill in the property details, and hit save.' },
    { q: 'How do I favorite a place?', a: 'Simply click the heart icon on any boarding card. You can view all your saved places in the "My Saved" tab to compare them later.' },
    { q: 'How do I edit my listing?', a: 'Landlords can visit their "Manage Hub" (next to Support) to view all active properties and click the Edit button to update pricing or details.' },
    { q: 'How do I contact a landlord?', a: 'When you click on a listing to view its details, you will see a contact section with the landlord’s email or phone number to reach out directly.' },
    { q: 'How do I change my password?', a: 'Go to your Profile page (by clicking your name in the navbar), enter your new password in the "New Password" field, and click "Update Profile".' },
    { q: 'How do I change the currency?', a: 'You can change your preferred currency from your Profile page. Once updated, all prices across the platform will automatically convert to your selected currency.' },
  ];

  const guide = [
    { title: 'How to search for a boarding', desc: 'Use the homepage search bar to type in your university name or city. You can filter by price or room type using the dropdown menus.' },
    { title: 'How to add a boarding', desc: 'Landlords must first create an account and select the "Landlord" role. Then, use the beautifully designed Add Listing portal to upload photos and details.' },
    { title: 'How favorites work', desc: 'Favoriting stores listings to your personal account. Under "My Saved", you can select up to 3 listings to compare them side-by-side!' },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      {/* Hero Section */}
      <section style={{
        background: 'linear-gradient(135deg, #1a0833 0%, #3d0d8f 60%, #6a1cf6 100%)',
        padding: '8rem 2rem 4rem', position: 'relative', overflow: 'hidden',
      }} className="responsive-section">
        <BlobBackground variant="hero" />
        <div className="container" style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          <span className="label-md" style={{ color: 'rgba(172,142,255,0.8)', marginBottom: '0.75rem', display: 'block' }}>
            ✦ We're Here to Help
          </span>
          <h1 className="display-md" style={{ color: 'white', fontFamily: 'var(--font-headline)', marginBottom: '1rem' }}>
            Support & Resources
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.7)', maxWidth: '520px', lineHeight: 1.7, fontSize: '1rem', margin: '0 auto 2rem' }}>
            Whether you're looking for answers, need to report an issue, or want to get in touch with our team, you're in the right place.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="section" style={{ position: 'relative', flex: 1 }}>
        <BlobBackground variant="subtle" />
        <div className="container" style={{ position: 'relative', zIndex: 1, maxWidth: '900px' }}>

          {/* Tabs */}
          <div style={{
            display: 'flex', gap: '0.75rem', marginBottom: '3rem', flexWrap: 'wrap',
            background: 'var(--surface-container-low)', padding: '0.5rem', borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-ambient)', justifyContent: 'center', border: '1px solid var(--glass-border)'
          }}>
            {[
              { id: 'contact', label: 'Contact Us', icon: 'mail' },
              { id: 'faq', label: 'FAQ & Guide', icon: 'help_center' },
              { id: 'report', label: 'Report Issue', icon: 'flag' },
            ].map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
                flex: tab.id === activeTab ? '2' : '1', minWidth: '120px', padding: '0.75rem 1rem',
                background: activeTab === tab.id ? 'var(--primary)' : 'transparent',
                color: activeTab === tab.id ? 'white' : 'var(--on-surface-variant)',
                borderRadius: 'var(--radius-md)', border: 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
                fontWeight: 600, fontSize: '0.85rem', transition: 'all 0.25s ease'
              }}>
                <span className="material-symbols-rounded" style={{ fontSize: '18px' }}>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
          {/* Tab Contents */}
          <div style={{
            background: 'var(--surface-container)', borderRadius: 'var(--radius-xl)',
            boxShadow: 'var(--shadow-ambient)', margin: '0 auto',
            maxWidth: '860px', border: '1px solid var(--glass-border)', paddingTop: '20px', paddingBottom: '20px'
          }} className="responsive-section">

            {/* Contact Tab */}
            {activeTab === 'contact' && (
              <div style={{ animation: 'fadeIn 0.4s ease', textAlign: 'center', padding: '1rem 0' }}>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', marginBottom: '3rem', flexWrap: 'wrap', padding: '2rem 0' }}>
                  <div style={{ padding: '2.5rem 2rem', background: 'var(--surface-container-low)', borderRadius: 'var(--radius-lg)', flex: '1', minWidth: '240px', maxWidth: '300px', border: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: 'var(--shadow-ambient)' }}>
                    <span className="material-symbols-rounded icon-filled" style={{ fontSize: '36px', color: 'var(--primary)', marginBottom: '1.25rem' }}>email</span>
                    <h3 className="title-md" style={{ marginBottom: '0.5rem', color: 'var(--on-surface)' }}>Email Us</h3>
                    <a href="mailto:support@futureteck.lk" style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.95rem', transition: 'opacity 0.2s' }} onMouseOver={e => e.target.style.opacity = 0.8} onMouseOut={e => e.target.style.opacity = 1}>support@futureteck.lk</a>
                  </div>
                  <div style={{ padding: '2.5rem 2rem', background: 'var(--surface-container-low)', borderRadius: 'var(--radius-lg)', flex: '1', minWidth: '240px', maxWidth: '300px', border: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: 'var(--shadow-ambient)' }}>
                    <span className="material-symbols-rounded icon-filled" style={{ fontSize: '36px', color: 'var(--primary)', marginBottom: '1.25rem' }}>call</span>
                    <h3 className="title-md" style={{ marginBottom: '0.5rem', color: 'var(--on-surface)' }}>Call Us</h3>
                    <a href="tel:+94722379561" style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.95rem', transition: 'opacity 0.2s' }} onMouseOver={e => e.target.style.opacity = 0.8} onMouseOut={e => e.target.style.opacity = 1}>+940722379561</a>
                  </div>
                </div>

                <div style={{ maxWidth: '640px', margin: '0 auto 4rem', padding: '3rem 2.5rem' }} className="glass-v3-3d">
                  <h3 className="title-lg" style={{ marginBottom: '2rem', color: 'var(--on-surface)', textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '1.1rem' }}>Send a Message</h3>
                  <form onSubmit={handleContactSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', textAlign: 'left' }}>
                    <div className="grid-2-stack" style={{ gap: '1.25rem' }}>
                      <PremiumInput 
                        label="Your Name" 
                        name="name" 
                        value={contactForm.name} 
                        onChange={e => setContactForm({ ...contactForm, name: e.target.value })} 
                        required 
                        placeholder="John Doe" 
                        icon="person"
                      />
                      <PremiumInput 
                        label="Email Address" 
                        name="email" 
                        value={contactForm.email} 
                        onChange={e => setContactForm({ ...contactForm, email: e.target.value })} 
                        type="email" 
                        required 
                        placeholder="john@example.com" 
                        icon="alternate_email"
                      />
                    </div>
                    <PremiumInput 
                      label="Message" 
                      name="message" 
                      value={contactForm.message} 
                      onChange={e => setContactForm({ ...contactForm, message: e.target.value })} 
                      rows={5} 
                      required 
                      placeholder="How can we help you?" 
                      icon="chat"
                    />
                    <button type="submit" disabled={submittingContact} className="btn btn-primary" style={{ alignSelf: 'center', padding: '1rem 2.5rem', marginTop: '1rem', opacity: submittingContact ? 0.7 : 1 }}>
                      {submittingContact ? 'Sending...' : 'Send Message'}
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* FAQ & Guide Tab */}
            {activeTab === 'faq' && (
              <div style={{ animation: 'fadeIn 0.4s ease' }}>
                <h3 className="title-lg" style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                  <span className="material-symbols-rounded" style={{ color: 'var(--primary)' }}>quiz</span>
                  Frequently Asked Questions
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '4rem', maxWidth: '700px', margin: '0 auto' }}>
                  {faqs.map((faq, i) => (
                    <div key={i} style={{ padding: '1.5rem', border: '1px solid var(--surface-container)', borderRadius: 'var(--radius-lg)', textAlign: 'left' }}>
                      <h4 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--on-surface)', marginBottom: '0.5rem' }}>{faq.q}</h4>
                      <p style={{ color: 'var(--on-surface-variant)', fontSize: '0.9rem', lineHeight: 1.6 }}>{faq.a}</p>
                    </div>
                  ))}
                </div>

                <h3 className="title-lg" style={{ marginBottom: '2rem', marginTop: '4rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                  <span className="material-symbols-rounded" style={{ color: 'var(--primary)' }}>menu_book</span>
                  Platform Guide
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
                  {guide.map((g, i) => (
                    <div key={i} style={{ padding: '1.5rem', background: 'rgba(106, 28, 246, 0.04)', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}>
                      <div style={{ width: '32px', height: '32px', background: 'var(--primary)', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', margin: '0 auto 1rem' }}>{i + 1}</div>
                      <h4 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--on-surface)', marginBottom: '0.5rem' }}>{g.title}</h4>
                      <p style={{ color: 'var(--on-surface-variant)', fontSize: '0.85rem', lineHeight: 1.6 }}>{g.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Report a Problem Tab */}
            {activeTab === 'report' && (
              <div style={{ animation: 'fadeIn 0.4s ease', textAlign: 'center' }}>
                <div style={{ padding: '1.5rem', background: 'rgba(225, 29, 72, 0.08)', borderRadius: 'var(--radius-lg)', marginBottom: '2.5rem', border: '1px solid rgba(225, 29, 72, 0.2)', maxWidth: '700px', margin: '0 auto' }}>
                  <h3 style={{ color: '#e11d48', fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                    <span className="material-symbols-rounded">gavel</span>
                    Community Safety First
                  </h3>
                  <p style={{ color: 'var(--on-surface-variant)', fontSize: '0.9rem', textAlign: 'center' }}>
                    We aim to keep our platform safe and accurate. Use this form to report fake listings, wrong locations, price mismatches, or inappropriate content.
                  </p>
                </div>

                <div style={{ maxWidth: '600px', margin: '0 auto' }}>
                  <form onSubmit={handleReportSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', textAlign: 'left' }}>
                    <div style={{ width: '100%' }}>
                      <label className="input-label">What are you reporting?</label>
                      <CustomSelect 
                        name="reason" 
                        value={reportForm.reason} 
                        onChange={e => setReportForm({ ...reportForm, reason: e.target.value })}
                        options={[
                          { value: 'fake', label: 'Fake / Scam Listing', icon: 'gavel' },
                          { value: 'location', label: 'Wrong Location', icon: 'location_off' },
                          { value: 'price', label: 'Price Mismatch', icon: 'money_off' },
                          { value: 'content', label: 'Inappropriate Content', icon: 'visibility_off' },
                          { value: 'other', label: 'Other Issue', icon: 'info' }
                        ]}
                      />
                    </div>
                    <PremiumInput 
                      label="Listing URL or ID (required)" 
                      name="targetId" 
                      value={reportForm.targetId} 
                      onChange={e => setReportForm({ ...reportForm, targetId: e.target.value })} 
                      required 
                      placeholder="e.g. https://.../listing/123" 
                      icon="link"
                    />
                    <PremiumInput 
                      label="Description of the problem" 
                      name="description" 
                      value={reportForm.description} 
                      onChange={e => setReportForm({ ...reportForm, description: e.target.value })} 
                      rows={5} 
                      required 
                      placeholder="Please provide specific details so we can investigate accurately." 
                      icon="report_problem"
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn"
                      style={{
                        alignSelf: 'center', padding: '1rem 3rem', background: '#e11d48',
                        color: 'white', border: 'none', borderRadius: 'var(--radius-full)',
                        fontWeight: 600, cursor: submitting ? 'not-allowed' : 'pointer',
                        marginTop: '1rem', opacity: submitting ? 0.7 : 1
                      }}
                    >
                      {submitting ? 'Submitting...' : 'Submit Report'}
                    </button>
                    {!user && <p style={{ fontSize: '0.8rem', color: '#e11d48', textAlign: 'center', marginTop: '0.5rem' }}>You must be logged in to report properties.</p>}
                  </form>
                </div>
              </div>
            )}

          </div>
        </div>
      </section>
      <Footer />
      <style>{`@keyframes fadeIn { from{opacity:0; transform:translateY(10px)} to{opacity:1; transform:translateY(0)} }`}</style>
    </div>
  );
}
