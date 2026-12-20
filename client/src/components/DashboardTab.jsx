import { useEffect, useState } from 'react';
import { ArrowRight, BarChart3, Calendar, CheckCircle2, ChevronLeft, ChevronRight, Circle, Flame, Plus, Sparkles, Trophy, Users } from 'lucide-react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

export default function DashboardTab({ onNavigate }) {
  const { user } = useAuth();
  const [habits, setHabits] = useState([]);
  const [calDate, setCalDate] = useState(() => new Date());

  useEffect(() => {
    apiRequest('/habits').then((d) => setHabits(d.habits || [])).catch(() => {});
  }, []);

  const completedHabits = habits.filter((h) => h.completed_today).length;
  const bestStreak = habits.reduce((max, h) => Math.max(max, h.streak || 0), 0);
  const successRate = habits.length > 0 ? Math.round((completedHabits / habits.length) * 100) : 0;
  const xp = user?.xp || 0;

  // Calendar calculation
  const year = calDate.getFullYear();
  const month = calDate.getMonth();
  const monthName = calDate.toLocaleString('default', { month: 'long', year: 'numeric' });
  const firstDay = new Date(year, month, 1).getDay(); // 0=Sun
  const startOffset = firstDay === 0 ? 6 : firstDay - 1; // Mon-first
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (successRate / 100) * circumference;

  return (
    <div className="bento-dashboard">
      {/* Top Greeting + Right Path Card */}
      <div className="bento-main-grid" style={{ alignItems: 'stretch' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div>
            <h1 style={{ fontSize: '1.85rem', fontWeight: 800 }}>
              Good Morning, {user?.username}! ☀️
            </h1>
            <p className="muted">Keep going! You're doing great!</p>
          </div>

          <div className="feed-grid" style={{ gridTemplateColumns: 'repeat(4, minmax(110px, 1fr))', gap: '0.65rem' }}>
            <div className="bento-card" style={{ padding: '0.75rem' }}>
              <strong style={{ fontSize: '1.15rem' }}>{completedHabits} / {habits.length}</strong>
              <span className="muted" style={{ fontSize: '0.75rem' }}>Habits Completed</span>
            </div>
            <div className="bento-card" style={{ padding: '0.75rem' }}>
              <strong style={{ fontSize: '1.15rem' }}>🔥 {bestStreak} Days</strong>
              <span className="muted" style={{ fontSize: '0.75rem' }}>Current Streak</span>
            </div>
            <div className="bento-card" style={{ padding: '0.75rem' }}>
              <strong style={{ fontSize: '1.15rem' }}>{successRate}%</strong>
              <span className="muted" style={{ fontSize: '0.75rem' }}>Success Rate</span>
            </div>
            <div className="bento-card" style={{ padding: '0.75rem' }}>
              <strong style={{ fontSize: '1.15rem' }}>+{xp} XP</strong>
              <span className="muted" style={{ fontSize: '0.75rem' }}>Total Earned</span>
            </div>
          </div>
        </div>

        <div
          className="bento-card"
          style={{
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.8), rgba(167, 243, 208, 0.5))',
            justifyContent: 'center',
          }}
        >
          <strong style={{ fontSize: '1.1rem' }}>You're on the right path!</strong>
          <p className="muted">A healthier, happier you is just a habit away.</p>
        </div>
      </div>

      {/* Middle 3-Column Row: Today's Habits | Your Progress | Habit Calendar */}
      <div className="bento-top-grid">
        <div className="bento-card">
          <div className="bento-section-title">
            <h3>Today's Habits</h3>
            <button
              type="button"
              className="profile-link-btn"
              style={{ fontSize: '0.82rem' }}
              onClick={() => onNavigate('habits')}
            >
              View All <ArrowRight size={13} />
            </button>
          </div>
          {habits.length === 0 ? (
            <p className="muted">No habits yet. Add one in Rituals!</p>
          ) : (
            <ul className="habit-list">
              {habits.slice(0, 5).map((h) => (
                <li key={h.id} className={`habit-item ${h.completed_today ? 'done' : ''}`} style={{ padding: '0.55rem 0.75rem' }}>
                  <span className="habit-toggle">
                    {h.completed_today ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                  </span>
                  <span className="habit-title" style={{ fontSize: '0.88rem' }}>{h.title}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bento-card" style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
          <h3 style={{ alignSelf: 'flex-start' }}>Your Progress</h3>
          <div className="ring-wrapper" style={{ width: 100, height: 100, margin: '0.75rem 0' }}>
            <svg width="100" height="100" viewBox="0 0 84 84">
              <circle cx="42" cy="42" r={radius} className="ring-bg" />
              <circle
                cx="42"
                cy="42"
                r={radius}
                className="ring-fill"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
              />
            </svg>
            <span className="ring-text" style={{ fontSize: '1.15rem' }}>{successRate}%</span>
          </div>
          <span className="muted">Goal Achieved Today</span>
        </div>

        <div className="bento-card">
          <div className="bento-section-title">
            <h3>
              <Calendar size={16} style={{ verticalAlign: 'middle', marginRight: 5 }} />
              Habit Calendar
            </h3>
            <div style={{ display: 'flex', gap: '0.25rem' }}>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setCalDate(new Date(year, month - 1, 1))}
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setCalDate(new Date(year, month + 1, 1))}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
          <strong style={{ textAlign: 'center', fontSize: '0.9rem' }}>{monthName}</strong>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.25rem', textAlign: 'center', fontSize: '0.72rem' }}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <span key={d} className="muted">{d}</span>
            ))}
            {Array.from({ length: startOffset }).map((_, i) => (
              <span key={`empty-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const isToday = isCurrentMonth && day === today.getDate();
              return (
                <span
                  key={day}
                  style={{
                    padding: '0.25rem 0',
                    borderRadius: '50%',
                    fontWeight: isToday ? 800 : 500,
                    background: isToday ? '#5cc43e' : 'transparent',
                    color: isToday ? '#ffffff' : 'var(--text)',
                  }}
                >
                  {day}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Row: Quick Actions | Quote | Your Streak */}
      <div className="bento-top-grid">
        <div className="bento-card">
          <h3>Quick Actions</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.45rem' }}>
            <button type="button" className="btn-secondary" onClick={() => onNavigate('habits')}>
              <Plus size={14} /> Add Habit
            </button>
            <button type="button" className="btn-secondary" onClick={() => onNavigate('stats')}>
              <BarChart3 size={14} /> Insights
            </button>
            <button type="button" className="btn-secondary" onClick={() => onNavigate('community')}>
              <Users size={14} /> Circle
            </button>
            <button type="button" className="btn-secondary" onClick={() => onNavigate('diet')}>
              <Sparkles size={14} /> Nourish
            </button>
          </div>
        </div>

        <div
          className="bento-card"
          style={{
            background: 'linear-gradient(135deg, #0b221a, #16a34a)',
            color: '#ffffff',
            justifyContent: 'center',
            textAlign: 'center',
          }}
        >
          <p style={{ fontStyle: 'italic', fontWeight: 600 }}>
            "You don't need to be perfect. You just need to be consistent."
          </p>
        </div>

        <div className="bento-card" style={{ justifyContent: 'center' }}>
          <span className="bento-label">
            <Flame size={14} /> Your Streak
          </span>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong className="bento-value">{bestStreak} Days</strong>
            <Trophy size={26} color="var(--amber)" />
          </div>
          <span className="muted">Keep the streak alive!</span>
        </div>
      </div>
    </div>
  );
}
