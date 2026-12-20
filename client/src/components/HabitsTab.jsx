import { useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  Dumbbell,
  Flame,
  Leaf,
  Lock,
  Plus,
  Snowflake,
  Sparkles,
  Sprout,
  Target,
  Trash2,
  Trophy,
  Unlock,
  X,
} from 'lucide-react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

const QUOTES = [
  'Small daily improvements over time lead to stunning results.',
  'You do not rise to the level of your goals. You fall to the level of your systems.',
  'Consistency is what transforms average into excellence.',
  'Every action you take is a vote for the type of person you wish to become.',
];

const MOOD_SUGGESTIONS = {
  low: {
    tip: 'Be gentle today. Start with a 5-min walk or a glass of water.',
    habit: '5-Min Fresh Air Walk',
  },
  okay: {
    tip: 'Steady pace! Knock out one small quest to build momentum.',
    habit: '10-Min Desk Stretch',
  },
  good: {
    tip: 'Great energy! Tackle your hardest habit first.',
    habit: '25-Min Deep Focus',
  },
  great: {
    tip: 'Unstoppable! Push for a bonus quest today.',
    habit: 'Bonus 15-Min Workout',
  },
};

function getCategoryIcon(category = '') {
  const c = category.toLowerCase();
  if (c.includes('health') || c.includes('fit') || c.includes('work')) {
    return { Icon: Dumbbell, bg: 'rgba(92, 196, 62, 0.16)', color: '#16a34a' };
  }
  if (c.includes('learn') || c.includes('study') || c.includes('read')) {
    return { Icon: BookOpen, bg: 'rgba(16, 185, 129, 0.16)', color: '#059669' };
  }
  if (c.includes('mind') || c.includes('medit') || c.includes('sleep')) {
    return { Icon: Leaf, bg: 'rgba(92, 196, 62, 0.18)', color: '#15803d' };
  }
  if (c.includes('prod') || c.includes('focus')) {
    return { Icon: Target, bg: 'rgba(11, 34, 26, 0.1)', color: '#0b221a' };
  }
  return { Icon: Sprout, bg: 'rgba(220, 239, 220, 0.9)', color: '#16a34a' };
}

function fireConfetti() {
  const colors = ['#5cc43e', '#10b981', '#38bdf8', '#f59e0b', '#a7f3d0'];
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;
  for (let i = 0; i < 24; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.left = `${cx}px`;
    el.style.top = `${cy}px`;
    el.style.background = colors[i % colors.length];
    const angle = (Math.PI * 2 * i) / 24;
    const dist = 70 + Math.random() * 110;
    el.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
    el.style.setProperty('--ty', `${Math.sin(angle) * dist - 30}px`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 900);
  }
}

export default function HabitsTab() {
  const { user, updateXp, updateFreezes } = useAuth();
  const [habits, setHabits] = useState([]);
  const [title, setTitle] = useState('');
  const [timeOfDay, setTimeOfDay] = useState('Morning');
  const [category, setCategory] = useState('Health');
  const [capsuleNote, setCapsuleNote] = useState('');
  const [showNewModal, setShowNewModal] = useState(false);
  const [filter, setFilter] = useState('all'); // all | active | completed | missed
  const [unlockedCapsule, setUnlockedCapsule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [alreadyDoneHabit, setAlreadyDoneHabit] = useState(null);
  const [mood, setMood] = useState(null);
  const [addedMoodHabit, setAddedMoodHabit] = useState(false);

  const quote = QUOTES[new Date().getDate() % QUOTES.length];

  async function loadHabits() {
    try {
      const data = await apiRequest('/habits');
      setHabits(data.habits);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHabits();
    apiRequest('/habits/mood')
      .then((data) => setMood(data.mood))
      .catch(() => {});
  }, []);

  async function handleMoodSelect(nextMood) {
    setMood(nextMood);
    setAddedMoodHabit(false);
    await apiRequest('/habits/mood', {
      method: 'PUT',
      body: JSON.stringify({ mood: nextMood }),
    }).catch(() => {});
  }

  async function handleAddMoodHabit(habitTitle) {
    try {
      const data = await apiRequest('/habits', {
        method: 'POST',
        body: JSON.stringify({ title: habitTitle, category: 'Mindfulness' }),
      });
      setHabits((prev) => [data.habit, ...prev]);
      setAddedMoodHabit(true);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAdd(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setError('');
    try {
      const data = await apiRequest('/habits', {
        method: 'POST',
        body: JSON.stringify({ title, category, capsule_note: capsuleNote }),
      });
      setHabits((prev) => [data.habit, ...prev]);
      setTitle('');
      setCapsuleNote('');
      setShowNewModal(false);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggle(habit) {
    if (habit.completed_today) {
      setAlreadyDoneHabit(habit);
      return;
    }
    try {
      const data = await apiRequest(`/habits/${habit.id}/toggle`, { method: 'PATCH' });
      setHabits((prev) => prev.map((h) => (h.id === habit.id ? data.habit : h)));
      fireConfetti();
      if (typeof data.xp === 'number') {
        updateXp(data.xp);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleFreeze(habit) {
    try {
      const data = await apiRequest(`/habits/${habit.id}/freeze`, { method: 'POST' });
      setHabits((prev) => prev.map((h) => (h.id === habit.id ? data.habit : h)));
      if (typeof data.freezes === 'number') {
        updateFreezes(data.freezes);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await apiRequest(`/habits/${id}`, { method: 'DELETE' });
      setHabits((prev) => prev.filter((h) => h.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  const completedCount = habits.filter((h) => h.completed_today).length;
  const remainingCount = habits.length - completedCount;
  const progress = habits.length > 0 ? Math.round((completedCount / habits.length) * 100) : 0;
  const bestStreak = habits.reduce((max, h) => Math.max(max, h.streak || 0), 0);

  const xp = user?.xp || 0;
  const level = Math.floor(xp / 100) + 1;

  const filteredHabits = habits.filter((h) => {
    if (filter === 'active') return !h.completed_today;
    if (filter === 'completed') return h.completed_today;
    if (filter === 'missed') return !h.completed_today && (h.streak || 0) === 0;
    return true;
  });

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const sparkValues = [
    Math.max(12, progress - 35),
    Math.max(18, progress - 25),
    Math.max(22, progress - 20),
    Math.max(28, progress - 14),
    Math.max(32, progress - 10),
    Math.max(38, progress - 4),
    Math.max(10, progress),
  ];
  const sparkPoints = sparkValues
    .map((v, i) => `${16 + i * 38},${52 - (v / 100) * 38}`)
    .join(' ');

  return (
    <div className="rituals-page">
      {/* Hero Banner */}
      <section className="rituals-hero">
        <div className="rituals-hero-left">
          <div className="rituals-title-row">
            <Sprout size={34} color="#5cc43e" />
            <h1>Rituals</h1>
          </div>
          <p className="muted rituals-subtitle">
            Build meaningful routines and make them a part of your everyday life.
          </p>
          <div className="rituals-hero-actions">
            <button
              type="button"
              className="rituals-new-btn"
              onClick={() => setShowNewModal(true)}
            >
              <Plus size={18} /> New Ritual
            </button>
            <span className="rank-chip">
              Lv. {level} • {xp} XP
            </span>
            <span className="streak-chip">
              <Flame size={13} /> {bestStreak}d Best
            </span>
            <span className="rank-chip">
              ❄️ {user?.freezes ?? 1} Freeze
            </span>
          </div>
        </div>
      </section>

      {/* Filter Pills */}
      <div className="rituals-filters">
        {[
          { key: 'all', label: 'All Rituals' },
          { key: 'active', label: 'Active' },
          { key: 'completed', label: 'Completed' },
          { key: 'missed', label: 'Missed' },
        ].map((f) => (
          <button
            key={f.key}
            type="button"
            className={`rituals-filter-pill ${filter === f.key ? 'active' : ''}`}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && <p className="error-msg">{error}</p>}

      {/* Main 2-Column Workspace */}
      <div className="rituals-workspace">
        {/* Left: 3-Column Ritual Cards Grid */}
        <div className="rituals-grid-wrap">
          {loading ? (
            <div className="bento-card">
              <p className="muted">Loading rituals...</p>
            </div>
          ) : filteredHabits.length === 0 ? (
            <div className="bento-card empty-state">
              {habits.length === 0
                ? 'No rituals yet. Click "+ New Ritual" to start building your routine!'
                : 'No rituals match this filter.'}
            </div>
          ) : (
            <div className="rituals-card-grid">
              {filteredHabits.map((habit) => {
                const { Icon, bg, color } = getCategoryIcon(habit.category);
                const barPct = habit.completed_today
                  ? 100
                  : Math.min(90, Math.max(8, ((habit.streak || 0) % 7) * 14));

                return (
                  <div
                    key={habit.id}
                    className={`ritual-card ${habit.completed_today ? 'done' : ''}`}
                  >
                    <div className="ritual-card-top">
                      <div className="ritual-icon-box" style={{ background: bg, color }}>
                        <Icon size={24} />
                      </div>
                      <div className="ritual-card-text">
                        <h3>{habit.title}</h3>
                        <p className="muted">{habit.category}</p>
                      </div>
                      <button
                        type="button"
                        className="btn-icon danger"
                        onClick={() => handleDelete(habit.id)}
                        aria-label="Delete ritual"
                        title="Delete ritual"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div className="ritual-card-mid">
                      <button
                        type="button"
                        className="ritual-status-btn"
                        onClick={() => handleToggle(habit)}
                        title={habit.completed_today ? 'Completed for today' : 'Mark as done'}
                      >
                        {habit.completed_today ? (
                          <CheckCircle2 size={18} color="#16a34a" />
                        ) : (
                          <Circle size={18} color="#607568" />
                        )}
                        <span>
                          {habit.completed_today ? 'Done today' : `${habit.streak || 0}d streak`}
                        </span>
                      </button>

                      <div className="ritual-badges">
                        {!habit.completed_today && (user?.freezes ?? 0) > 0 && (
                          <button
                            type="button"
                            className="ritual-mini-btn"
                            onClick={() => handleFreeze(habit)}
                            title="Use 1 Streak Freeze"
                          >
                            <Snowflake size={12} /> Freeze
                          </button>
                        )}
                        {habit.has_capsule &&
                          (habit.capsule_note ? (
                            <button
                              type="button"
                              className="ritual-mini-btn accent"
                              onClick={() => setUnlockedCapsule(habit)}
                              title="Open Time-Capsule Note"
                            >
                              <Unlock size={12} /> Capsule
                            </button>
                          ) : (
                            <span className="ritual-mini-pill" title="Unlocks at 7-day streak">
                              <Lock size={11} /> 7d
                            </span>
                          ))}
                      </div>
                    </div>

                    <div className="ritual-bar-track">
                      <div
                        className="ritual-bar-fill"
                        style={{ width: `${barPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Progress Card & Consistency Banner */}
        <aside className="rituals-side">
          <div className="bento-card rituals-progress-card">
            <div className="bento-section-title">
              <h3>Your Ritual Progress</h3>
              <span className="ritual-week-pill">Today</span>
            </div>

            <div className="rituals-ring-row">
              <div className="rituals-ring-wrap">
                <svg width="112" height="112" viewBox="0 0 112 112">
                  <circle cx="56" cy="56" r={radius} className="rituals-ring-bg" />
                  <circle
                    cx="56"
                    cy="56"
                    r={radius}
                    className="rituals-ring-fill"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                  />
                </svg>
                <div className="rituals-ring-center">
                  <strong>{progress}%</strong>
                  <span>Completion</span>
                </div>
              </div>

              <div className="rituals-progress-stats">
                <div className="rituals-stat-item">
                  <span className="rituals-stat-icon green">
                    <Check size={14} />
                  </span>
                  <div>
                    <strong>{completedCount}</strong>
                    <span className="muted">Completed</span>
                  </div>
                </div>
                <div className="rituals-stat-item">
                  <span className="rituals-stat-icon red">
                    <X size={14} />
                  </span>
                  <div>
                    <strong>{remainingCount}</strong>
                    <span className="muted">Remaining</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="rituals-sparkline">
              <svg viewBox="0 0 260 62" width="100%" height="62">
                <polyline
                  fill="none"
                  stroke="#5cc43e"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={sparkPoints}
                />
                {sparkValues.map((v, i) => (
                  <circle
                    key={i}
                    cx={16 + i * 38}
                    cy={52 - (v / 100) * 38}
                    r={i === 6 ? 4.5 : 3}
                    fill={i === 6 ? '#0b221a' : '#5cc43e'}
                  />
                ))}
              </svg>
              <div className="rituals-days-row">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* New Ritual Modal */}
      {showNewModal && (
        <div className="modal-backdrop" onClick={() => setShowNewModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>New Ritual</h3>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setShowNewModal(false)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAdd} className="auth-form">
              <label>
                Ritual Title
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Read 20 pages"
                  required
                />
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                <label>
                  Time of Day
                  <input
                    type="text"
                    value={timeOfDay}
                    onChange={(e) => setTimeOfDay(e.target.value)}
                    placeholder="Morning"
                  />
                </label>
                <label>
                  Category
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Health"
                  />
                </label>
              </div>
              <label>
                Optional Time-Capsule Note (unlocks at 7d streak)
                <input
                  type="text"
                  value={capsuleNote}
                  onChange={(e) => setCapsuleNote(e.target.value)}
                  placeholder="Why are you starting this ritual?"
                />
              </label>
              <button type="submit" className="rituals-new-btn" style={{ width: '100%', justifyContent: 'center' }}>
                <Plus size={18} /> Create Ritual
              </button>
            </form>
          </div>
        </div>
      )}

      {alreadyDoneHabit && (
        <div className="modal-backdrop" onClick={() => setAlreadyDoneHabit(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Already Completed!</h3>
            </div>
            <p className="muted">
              You've already marked <strong>"{alreadyDoneHabit.title}"</strong> as done for today.
              Come back tomorrow to keep your {alreadyDoneHabit.streak}d streak going!
            </p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => setAlreadyDoneHabit(null)}
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {unlockedCapsule && (
        <div className="modal-backdrop" onClick={() => setUnlockedCapsule(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Time-Capsule Unlocked!</h3>
            </div>
            <p className="muted">
              Note from your past self for <strong>"{unlockedCapsule.title}"</strong>:
            </p>
            <div className="quote-banner">"{unlockedCapsule.capsule_note}"</div>
            <button
              type="button"
              className="btn-primary"
              onClick={() => setUnlockedCapsule(null)}
            >
              Awesome!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
