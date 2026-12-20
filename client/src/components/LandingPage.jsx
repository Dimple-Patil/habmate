import { ArrowRight, BarChart3, CheckCircle2, Dumbbell, Moon, Salad, Sparkles, Users, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';

const FEATURES = [
  { icon: CheckCircle2, title: 'Daily Timeline', desc: 'Organize habits into Morning, Afternoon, and Evening blocks.' },
  { icon: Salad, title: 'Diet & Water', desc: 'Auto-fetch meal calories & protein and track daily hydration.' },
  { icon: Dumbbell, title: 'Workout Timer', desc: 'Guided routines with an inline-editable countdown timer.' },
  { icon: Moon, title: 'Sleep Planner', desc: 'Circular clock wake-up picker & evening wind-down checklist.' },
  { icon: Wallet, title: 'Savings Coach', desc: 'Log no-spend wins and watch your monthly savings grow.' },
  { icon: BarChart3, title: '6-Month Heatmaps', desc: 'GitHub-style contribution grids for every single habit.' },
  { icon: Users, title: 'Community & Nudges', desc: 'Follow friends, climb the leaderboard, and send nudges.' },
  { icon: Sparkles, title: 'XP, Streaks & Capsules', desc: 'Earn XP, protect streaks with Freezes, and unlock 7-day notes.' },
];

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Full-Bleed Editorial Hero */}
      <section
        id="home"
        style={{
          position: 'relative',
          minHeight: '88vh',
          backgroundImage: `url('/habmate-hero.jpg')`,
          WebkitMaskImage: 'linear-gradient(to bottom, black 75%, transparent 100%)',
          maskImage: 'linear-gradient(to bottom, black 75%, transparent 100%)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          color: '#0b221a',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          gap: '2.25rem',
          padding: '1.5rem 3.5rem 3rem',
        }}
      >
        {/* Top Navbar */}
        <header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <div className="brand-inline">
            <img src="/habmate-logo.jpg" alt="HabMate logo" className="brand-icon" />
            <span style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: '1.35rem', color: '#0b221a' }}>
              HabMate
            </span>
          </div>

          <nav className="glass-nav-links">
            <a href="#home" style={{ textDecoration: 'none' }}>
              <button type="button" className="active">Home</button>
            </a>
            <Link to="/about" style={{ textDecoration: 'none' }}>
              <button type="button">About Us</button>
            </Link>
            <Link to="/contact" style={{ textDecoration: 'none' }}>
              <button type="button">Contact</button>
            </Link>
          </nav>

          <Link
            to="/signup"
            style={{
              background: '#244c3c',
              color: '#ffffff',
              textDecoration: 'none',
              padding: '0.6rem 1.25rem',
              borderRadius: '999px',
              fontWeight: 700,
              fontSize: '0.9rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            Get Started <ArrowRight size={16} />
          </Link>
        </header>

        {/* Hero Copy */}
        <div
          className="landing-fade-up"
          style={{
            maxWidth: 460,
            display: 'flex',
            flexDirection: 'column',
            gap: '0.85rem',
            marginTop: '0.25rem',
            marginLeft: 'clamp(0px, 16vw, 240px)',
          }}
        >
          <h1 style={{ fontSize: '3.25rem', fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.03em', color: '#0b221a' }}>
            Small Steps.
            <br />
            <span style={{ color: '#5a8f3d' }}>Big Changes.</span>
          </h1>

          <p style={{ color: '#244c3c', fontSize: '1.1rem', lineHeight: 1.6, fontWeight: 500 }}>
            Track. Plan. Achieve.
            <br />
            Build the habits you love.
          </p>

          <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center', flexWrap: 'wrap', marginTop: '0.25rem' }}>
            <Link
              to="/signup"
              className="landing-cta-pulse"
              style={{
                background: '#244c3c',
                color: '#ffffff',
                textDecoration: 'none',
                padding: '0.85rem 1.65rem',
                borderRadius: '999px',
                fontWeight: 700,
                fontSize: '1rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              Start Your Journey <ArrowRight size={17} />
            </Link>
            <Link
              to="/login"
              style={{
                color: '#0b221a',
                background: 'rgba(255, 255, 255, 0.7)',
                backdropFilter: 'blur(8px)',
                textDecoration: 'none',
                padding: '0.85rem 1.4rem',
                borderRadius: '999px',
                border: '1px solid rgba(11, 34, 26, 0.2)',
                fontWeight: 600,
              }}
            >
              Log In
            </Link>
          </div>
        </div>
      </section>

      {/* Features & Steps */}
      <main className="app-main" style={{ padding: '3rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
        <section id="features" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h2 style={{ textAlign: 'center', fontSize: '1.75rem' }}>Everything You Need in One Place</h2>
          <div className="feed-grid">
            {FEATURES.map((f, idx) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="bento-card landing-pop landing-feature-card"
                  style={{ animationDelay: `${idx * 60}ms` }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)' }}>
                    <Icon size={20} />
                    <strong style={{ color: 'var(--text)' }}>{f.title}</strong>
                  </div>
                  <p className="muted">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section id="contact" className="bento-card landing-fade-up">
          <h2>Contact</h2>
          <p className="muted">
            Have feedback or questions? Reach out to us at <strong>dimple2005patil@gmail.com</strong>.
          </p>
        </section>
      </main>
    </div>
  );
}
