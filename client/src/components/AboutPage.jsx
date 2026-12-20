import { Activity, ArrowRight, BookOpen, CalendarCheck, Dumbbell, Heart, Moon, PiggyBank, Sprout, Target, Users, Utensils } from 'lucide-react';
import { Link } from 'react-router-dom';

const MODULES = [
  { icon: Activity, title: 'Pulse', desc: 'Your complete daily progress.' },
  { icon: CalendarCheck, title: 'Rituals', desc: 'Build meaningful routines.' },
  { icon: Utensils, title: 'Nourish', desc: 'Track nutrition and hydration.' },
  { icon: Dumbbell, title: 'Move', desc: 'Stay active and healthy.' },
  { icon: BookOpen, title: 'Focus', desc: 'Improve productivity.' },
  { icon: Moon, title: 'Rest', desc: 'Prioritize quality sleep.' },
  { icon: PiggyBank, title: 'Stash', desc: 'Develop saving habits.' },
  { icon: Users, title: 'Circle', desc: 'Grow together with a community.' },
];

export default function AboutPage() {
  return (
    <div className="app-shell">
      <header className="glass-navbar">
        <div className="brand-inline">
          <img src="/habmate-logo.jpg" alt="HabMate logo" className="brand-icon" />
          <span className="brand-logo">HabMate</span>
        </div>
        <nav className="glass-nav-links">
          <Link to="/" style={{ textDecoration: 'none' }}>
            <button type="button">Home</button>
          </Link>
          <Link to="/about" style={{ textDecoration: 'none' }}>
            <button type="button" className="active">About Us</button>
          </Link>
          <Link to="/contact" style={{ textDecoration: 'none' }}>
            <button type="button">Contact</button>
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

      <main className="app-main" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {/* 1. Hero Section */}
        <section
          className="bento-card landing-fade-up"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            alignItems: 'center',
            gap: '2rem',
            padding: '2rem',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <span className="rank-chip" style={{ width: 'fit-content' }}>
              MORE THAN JUST A HABIT TRACKER
            </span>
            <h1 style={{ fontSize: '2.35rem', lineHeight: 1.15 }}>
              Small Steps Today.
              <br />
              <span style={{ color: '#5a8f3d' }}>A Better You Tomorrow.</span>
            </h1>
            <p className="muted">
              HabMate was created to make personal growth simple, enjoyable, and achievable. We
              believe that meaningful changes don't happen overnight; they happen through small
              habits repeated every day.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
              <a href="#why-habmate" className="btn-primary" style={{ textDecoration: 'none', background: '#0b221a', color: '#fff' }}>
                Our Mission <ArrowRight size={16} />
              </a>
              <Link to="/signup" className="btn-secondary" style={{ textDecoration: 'none' }}>
                Explore HabMate
              </Link>
            </div>
          </div>
          <img
            src="/habmate-about.jpg"
            alt="HabMate Wellness Lifestyle"
            style={{
              width: '100%',
              borderRadius: 16,
              objectFit: 'cover',
              maxHeight: 320,
              border: '1px solid var(--border)',
            }}
          />
        </section>

        {/* 2. Dark Forest "Why We Built HabMate" Band */}
        <section
          id="why-habmate"
          className="bento-card"
          style={{
            background: 'linear-gradient(135deg, #0b221a, #12382b)',
            color: '#ffffff',
            padding: '2rem',
            gap: '1.25rem',
          }}
        >
          <span className="rank-chip" style={{ width: 'fit-content', background: 'rgba(92, 196, 62, 0.22)', color: '#a7f3d0' }}>
            WHY WE BUILT HABMATE
          </span>
          <h2 style={{ fontSize: '1.8rem' }}>Why We Built HabMate</h2>
          <p style={{ color: '#cbd5e1', maxWidth: 640 }}>
            Building good habits shouldn't feel like a difficult task. HabMate brings your everyday
            goals into one place, helping you stay consistent, focused, and motivated.
          </p>
          <div className="bento-top-grid">
            <div className="bento-card" style={{ background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.14)', color: '#fff' }}>
              <Sprout size={22} color="#9ae655" />
              <strong>Grow Every Day</strong>
              <span style={{ color: '#cbd5e1', fontSize: '0.88rem' }}>Focus on small improvements.</span>
            </div>
            <div className="bento-card" style={{ background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.14)', color: '#fff' }}>
              <Target size={22} color="#9ae655" />
              <strong>Stay Consistent</strong>
              <span style={{ color: '#cbd5e1', fontSize: '0.88rem' }}>Turn your goals into routines.</span>
            </div>
            <div className="bento-card" style={{ background: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.14)', color: '#fff' }}>
              <Heart size={22} color="#9ae655" />
              <strong>Live Better</strong>
              <span style={{ color: '#cbd5e1', fontSize: '0.88rem' }}>Build a balanced lifestyle.</span>
            </div>
          </div>
        </section>

        {/* 3. What Makes HabMate Different? */}
        <section className="bento-card" style={{ padding: '2rem', gap: '1.25rem' }}>
          <span className="rank-chip" style={{ width: 'fit-content' }}>WHAT MAKES HABMATE DIFFERENT?</span>
          <h2 style={{ fontSize: '1.75rem' }}>
            What Makes HabMate <span style={{ color: '#5a8f3d' }}>Different?</span>
          </h2>
          <div className="feed-grid">
            {MODULES.map((m) => {
              const Icon = m.icon;
              return (
                <div key={m.title} className="bento-card" style={{ padding: '1rem' }}>
                  <Icon size={20} color="#16a34a" />
                  <strong>{m.title}</strong>
                  <span className="muted" style={{ fontSize: '0.85rem' }}>{m.desc}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. Quote Banner */}
        <section
          className="bento-card"
          style={{
            background: 'linear-gradient(135deg, #133b2d, #0b221a)',
            color: '#ffffff',
            textAlign: 'center',
            padding: '2.25rem 1.5rem',
            alignItems: 'center',
          }}
        >
          <h2 style={{ fontSize: '1.6rem', fontStyle: 'italic' }}>
            "You don't need to be perfect. You just need to be consistent."
          </h2>
          <p style={{ color: '#a7f3d0', fontSize: '0.95rem' }}>
            Every completed habit is a small victory. Every new day is another opportunity to grow.
          </p>
        </section>

        {/* 5. Bottom CTA */}
        <section
          className="bento-card"
          style={{
            background: '#0b221a',
            color: '#ffffff',
            textAlign: 'center',
            padding: '2.25rem 1.5rem',
            alignItems: 'center',
            gap: '0.9rem',
          }}
        >
          <h2 style={{ fontSize: '1.7rem' }}>Your Best Version Starts With One Small Step.</h2>
          <p style={{ color: '#cbd5e1' }}>Don't wait for the perfect moment. Start building the life you want today.</p>
          <Link to="/signup" className="btn-primary" style={{ textDecoration: 'none', borderRadius: 999, padding: '0.75rem 1.5rem' }}>
            Get Started with HabMate <ArrowRight size={16} />
          </Link>
        </section>
      </main>
    </div>
  );
}
