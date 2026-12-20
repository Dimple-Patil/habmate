import { useEffect, useState } from 'react';
import { ArrowRight, Eye, EyeOff, Heart, Sprout, TrendingUp } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ initialMode = 'login' }) {
  const { login, register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(initialMode === 'signup');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [oauthNotice, setOauthNotice] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setIsRegister(initialMode === 'signup');
    setError('');
  }, [initialMode]);

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId || !window.google?.accounts?.id) return;

    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async (response) => {
        if (!response?.credential) return;
        setError('');
        setOauthNotice('');
        setSubmitting(true);
        try {
          await loginWithGoogle(response.credential);
          navigate('/dashboard');
        } catch (err) {
          setError(err.message || 'Google sign-in failed');
        } finally {
          setSubmitting(false);
        }
      },
    });
  }, [loginWithGoogle, navigate]);

  function handleGoogleClick() {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) {
      setOauthNotice('Google Sign-In is not configured (missing VITE_GOOGLE_CLIENT_ID).');
      return;
    }
    if (!window.google?.accounts?.id) {
      setOauthNotice('Google Sign-In is still loading. Please try again in a moment.');
      return;
    }
    setOauthNotice('');
    setError('');
    window.google.accounts.id.prompt();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (isRegister) {
        await register(username, email, password);
      } else {
        await login(email, password);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundImage: `linear-gradient(to bottom, rgba(238, 247, 240, 0.2), rgba(238, 247, 240, 0.12)), url('/habmate-contact.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        display: 'grid',
        placeItems: 'center',
        padding: '2rem 1.5rem',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 1020,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '2.5rem',
          alignItems: 'center',
        }}
      >
        {/* Left Branding & Pillars */}
        <div className="landing-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Link to="/" className="brand-inline" style={{ textDecoration: 'none', width: 'fit-content' }}>
            <img src="/habmate-logo.jpg" alt="HabMate logo" className="brand-icon" />
            <span style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: '1.35rem', color: '#0b221a' }}>
              HabMate
            </span>
          </Link>

          <h1 style={{ fontSize: '2.45rem', fontWeight: 800, lineHeight: 1.12, color: '#0b221a' }}>
            Build Better Habits.
            <br />
            <span style={{ color: '#5a8f3d' }}>Live a Healthier Life.</span>
          </h1>

          <p className="muted" style={{ maxWidth: 420, fontSize: '1rem' }}>
            Track your habits, achieve your goals, and grow into the best version of yourself.
          </p>

          <div className="bento-top-grid" style={{ marginTop: '0.5rem' }}>
            <div className="bento-card" style={{ padding: '0.9rem', alignItems: 'center', textAlign: 'center' }}>
              <Sprout size={20} color="#16a34a" />
              <strong style={{ fontSize: '0.85rem' }}>Stay Consistent</strong>
            </div>
            <div className="bento-card" style={{ padding: '0.9rem', alignItems: 'center', textAlign: 'center' }}>
              <Heart size={20} color="#16a34a" />
              <strong style={{ fontSize: '0.85rem' }}>Live Healthier</strong>
            </div>
            <div className="bento-card" style={{ padding: '0.9rem', alignItems: 'center', textAlign: 'center' }}>
              <TrendingUp size={20} color="#16a34a" />
              <strong style={{ fontSize: '0.85rem' }}>Grow Happier</strong>
            </div>
          </div>
        </div>

        {/* Right Frosted-Glass Auth Card */}
        <div className="auth-card landing-fade-up" style={{ maxWidth: 430, justifySelf: 'center' }}>
          <div className="auth-tabs">
            <button
              type="button"
              className={!isRegister ? 'active' : ''}
              onClick={() => navigate('/login')}
            >
              Login
            </button>
            <button
              type="button"
              className={isRegister ? 'active' : ''}
              onClick={() => navigate('/signup')}
            >
              Sign Up
            </button>
          </div>

          <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.45rem' }}>{isRegister ? 'Create Account' : 'Welcome Back!'}</h2>
            <p className="muted" style={{ fontSize: '0.88rem' }}>
              {isRegister ? 'Start your habit journey today' : "Let's continue your journey"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {isRegister && (
              <label>
                Username
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="alex_habits"
                  required
                />
              </label>
            )}
            <label>
              Email Address
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </label>
            <label>
              Password
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  minLength={6}
                  required
                  style={{ width: '100%', paddingRight: '2.5rem' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  style={{
                    position: 'absolute',
                    right: 10,
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--muted)',
                    cursor: 'pointer',
                    display: 'flex',
                  }}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>

            {!isRegister && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem' }}>
                <label style={{ flexDirection: 'row', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={keepSignedIn}
                    onChange={(e) => setKeepSignedIn(e.target.checked)}
                    style={{ width: 15, height: 15 }}
                  />
                  Keep me signed in
                </label>
                <button
                  type="button"
                  onClick={() => setOauthNotice('Password reset is available via support@habmate.app.')}
                  style={{ background: 'transparent', border: 'none', color: '#0b221a', cursor: 'pointer', fontWeight: 600 }}
                >
                  Forgot password?
                </button>
              </div>
            )}

            {error && <p className="error-msg">{error}</p>}
            {oauthNotice && <p className="muted" style={{ fontSize: '0.8rem', textAlign: 'center' }}>{oauthNotice}</p>}

            <button
              type="submit"
              className="btn-primary"
              disabled={submitting}
              style={{ background: '#0b221a', color: '#ffffff', borderRadius: 999, padding: '0.75rem' }}
            >
              {submitting ? 'Please wait...' : isRegister ? 'Create Account' : 'Log In'}
              {!submitting && <ArrowRight size={16} />}
            </button>
          </form>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', margin: '1rem 0' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            <span className="muted" style={{ fontSize: '0.8rem' }}>or</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            <button
              type="button"
              className="btn-secondary"
              style={{ borderRadius: 999, background: '#ffffff', justifyContent: 'center' }}
              onClick={handleGoogleClick}
              disabled={submitting}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </button>
          </div>

          <p className="muted" style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.85rem' }}>
            {isRegister ? 'Already have an account? ' : "Don't have an account? "}
            <button
              type="button"
              onClick={() => navigate(isRegister ? '/login' : '/signup')}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#0b221a',
                fontWeight: 700,
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
            >
              {isRegister ? 'Login' : 'Sign Up'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
