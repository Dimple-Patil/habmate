import { useState } from 'react';
import { ArrowRight, CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setError('');
    const accessKey = import.meta.env.VITE_WEB3FORMS_KEY;
    if (!accessKey) {
      setError('Contact form is not configured yet. Add VITE_WEB3FORMS_KEY in client/.env.');
      return;
    }
    setSending(true);
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: accessKey,
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim() || 'New HabMate Contact Message',
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.message || 'Failed to send message');
      }
      setSent(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err.message || 'Could not send message right now.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundImage: `linear-gradient(to bottom, rgba(238, 247, 240, 0.25), rgba(238, 247, 240, 0.15)), url('/habmate-contact.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        padding: '1.25rem 2.5rem 3rem',
      }}
    >
      <header className="glass-navbar" style={{ marginBottom: '2.5rem' }}>
        <div className="brand-inline">
          <img src="/habmate-logo.jpg" alt="HabMate logo" className="brand-icon" />
          <span className="brand-logo">HabMate</span>
        </div>
        <nav className="glass-nav-links">
          <Link to="/" style={{ textDecoration: 'none' }}>
            <button type="button">Home</button>
          </Link>
          <Link to="/about" style={{ textDecoration: 'none' }}>
            <button type="button">About Us</button>
          </Link>
          <Link to="/contact" style={{ textDecoration: 'none' }}>
            <button type="button" className="active">Contact</button>
          </Link>
        </nav>
        <div className="header-right">
          <Link to="/login" className="btn-secondary" style={{ textDecoration: 'none' }}>
            Log In
          </Link>
          <Link to="/signup" className="btn-primary" style={{ textDecoration: 'none' }}>
            Get Started <ArrowRight size={16} />
          </Link>
        </div>
      </header>

      <main
        className="app-main"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '2.25rem',
          alignItems: 'center',
        }}
      >
        <div className="landing-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <span className="rank-chip" style={{ width: 'fit-content' }}>Get in Touch</span>
          <h1 style={{ fontSize: '2.8rem', fontWeight: 800, lineHeight: 1.1, color: '#0b221a' }}>
            Contact Us
          </h1>
          <p style={{ fontSize: '1.15rem', fontWeight: 600, color: '#0b221a' }}>
            We'd love to hear from you!
          </p>
          <p className="muted">
            Have a question, suggestion, or just want to say hi? Our team is here to help.
          </p>

          <div className="bento-top-grid" style={{ marginTop: '0.5rem' }}>
            <div className="bento-card" style={{ padding: '0.9rem' }}>
              <Mail size={18} color="#16a34a" />
              <strong style={{ fontSize: '0.88rem' }}>Email Us</strong>
              <span className="muted" style={{ fontSize: '0.78rem' }}>dimple2005patil@gmail.com</span>
            </div>
            <div className="bento-card" style={{ padding: '0.9rem' }}>
              <Phone size={18} color="#16a34a" />
              <strong style={{ fontSize: '0.88rem' }}>Call Us</strong>
              <span className="muted" style={{ fontSize: '0.78rem' }}>8369615387</span>
            </div>
            <div className="bento-card" style={{ padding: '0.9rem' }}>
              <MapPin size={18} color="#16a34a" />
              <strong style={{ fontSize: '0.88rem' }}>Visit Us</strong>
              <span className="muted" style={{ fontSize: '0.78rem' }}>123 Growth St, India</span>
            </div>
          </div>
        </div>

        <section className="bento-card landing-fade-up" style={{ padding: '1.75rem', gap: '1rem' }}>
          <div>
            <h3>Send Us a Message</h3>
            <p className="muted">We'll get back to you as soon as possible.</p>
          </div>

          {sent ? (
            <div
              className="bento-card"
              style={{ background: 'rgba(16, 185, 129, 0.14)', borderColor: 'rgba(16, 185, 129, 0.4)' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)' }}>
                <CheckCircle2 size={20} />
                <strong>Message Sent!</strong>
              </div>
              <p className="muted">Thanks for reaching out—we'll reply soon.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="auth-form">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name *"
                  required
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your Email *"
                  required
                />
              </div>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject *"
                required
              />
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Your Message *"
                required
                style={{
                  background: '#f8fbf9',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: '0.7rem 0.9rem',
                  fontFamily: 'inherit',
                  fontSize: '0.95rem',
                  color: 'var(--text)',
                  resize: 'vertical',
                }}
              />
              {error && <p className="error-msg">{error}</p>}
              <button
                type="submit"
                className="btn-primary"
                disabled={sending}
                style={{ background: '#0b221a', color: '#ffffff', borderRadius: 999 }}
              >
                <Send size={16} /> {sending ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
