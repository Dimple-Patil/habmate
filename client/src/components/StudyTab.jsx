import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Brain,
  Check,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Flame,
  Headphones,
  Leaf,
  Lightbulb,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sprout,
  Star,
  Target,
  Timer,
} from 'lucide-react';
import { apiRequest } from '../api';

const STUDY_TRACKS = {
  Coding: {
    dailyGoal: '20 min/day',
    quests: [
      'Solve 1 DSA / coding problem',
      'Read 1 technical article or docs page',
      'Build or refactor 1 small feature',
    ],
    habit: '20-Min Daily Coding Practice',
  },
  English: {
    dailyGoal: '20 min/day',
    quests: [
      'Learn & use 5 new vocabulary words',
      'Read 10 pages of an English book',
      'Speak or write a 5-sentence summary',
    ],
    habit: '20-Min English Fluency',
  },
  'Exam Prep': {
    dailyGoal: '25 min/day',
    quests: [
      'Revise 1 core chapter / formula sheet',
      'Practice 10 timed MCQs or past questions',
      'Review mistakes & write key takeaways',
    ],
    habit: '25-Min Focused Exam Prep',
  },
  Design: {
    dailyGoal: '20 min/day',
    quests: [
      'Study 1 UI/UX case study or layout',
      'Recreate 1 component in Figma / CSS',
      'Review typography & color contrast',
    ],
    habit: '20-Min UI/UX Design Practice',
  },
};

const FOCUS_TIPS = [
  'Try the Pomodoro Technique: 25 min focus, 5 min break.',
  'Silence notifications and keep only one tab open.',
  'Write down your #1 goal before starting each session.',
];

const FOCUS_ACTIVITIES = [
  { label: 'Focus Timer', icon: Timer, tab: 'sessions' },
  { label: 'Brain Games', icon: Brain, tab: 'overview' },
  { label: 'Task Planner', icon: ClipboardCheck, tab: 'sessions' },
  { label: 'Mindful Break', icon: Leaf, tab: 'overview' },
  { label: 'Audio Focus', icon: Headphones, tab: 'overview' },
];

function formatTime(totalSeconds) {
  const m = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const s = String(totalSeconds % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export default function StudyTab() {
  const [subTab, setSubTab] = useState('overview'); // overview | sessions
  const [track] = useState('Coding');
  const [checked, setChecked] = useState({});
  const [customQuests, setCustomQuests] = useState([]);
  const [newQuest, setNewQuest] = useState('');
  const [added, setAdded] = useState({});
  const [timerMins, setTimerMins] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);
  const [learningStreak, setLearningStreak] = useState(0);
  const [error, setError] = useState('');

  const current = STUDY_TRACKS[track];
  const allQuests = [...current.quests, ...customQuests];
  const completedQuests = allQuests.filter((_, idx) => !!checked[idx]).length;
  const focusScore = allQuests.length > 0 ? Math.round((completedQuests / allQuests.length) * 100) : 0;

  async function handleAddQuest(e) {
    e.preventDefault();
    const title = newQuest.trim();
    if (!title) return;
    setError('');
    try {
      await apiRequest('/habits', {
        method: 'POST',
        body: JSON.stringify({ title, category: 'Learning' }),
      });
      setCustomQuests((prev) => [title, ...prev]);
      setNewQuest('');
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    setChecked({});
    apiRequest('/habits')
      .then((data) => {
        const learningHabits = data.habits.filter((h) => h.category === 'Learning');
        setCustomQuests(learningHabits.map((h) => h.title));
        const maxStreak = learningHabits.reduce((m, h) => Math.max(m, h.streak || 0), 0);
        setLearningStreak(maxStreak);
      })
      .catch(() => {});
  }, [track]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  async function handleAddHabit(title) {
    setError('');
    try {
      await apiRequest('/habits', {
        method: 'POST',
        body: JSON.stringify({ title, category: 'Learning' }),
      });
      setAdded((prev) => ({ ...prev, [title]: true }));
    } catch (err) {
      setError(err.message);
    }
  }

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (focusScore / 100) * circumference;
  const streakPct = Math.min(100, Math.round((learningStreak / 7) * 100));
  const streakDashoffset = circumference - (streakPct / 100) * circumference;

  const sparkValues = [45, 58, 72, 68, 52, 66, Math.max(20, focusScore || 75)];
  const sparkPoints = sparkValues
    .map((v, i) => `${24 + i * 62},${72 - (v / 100) * 52}`)
    .join(' ');
  const sparkArea = `24,80 ${sparkPoints} 396,80`;

  return (
    <div className="rituals-page">
      {/* Hero Banner */}
      <section className="move-hero">
        <div className="rituals-hero-left">
          <div className="rituals-title-row">
            <Target size={34} color="#5cc43e" />
            <h1>Focus</h1>
          </div>
          <p className="muted rituals-subtitle">
            Sharpen your mind. Stay present. Achieve more.
          </p>
          <div className="rituals-filters" style={{ marginTop: '0.25rem' }}>
            {[
              { key: 'overview', label: 'Overview' },
              { key: 'sessions', label: 'Focus Sessions' },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                className={`rituals-filter-pill ${subTab === t.key ? 'active' : ''}`}
                onClick={() => setSubTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="focus-hero-banner">
          <img
            src="/habmate-focus-banner.jpg"
            alt="Focus Plan Achieve"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <div className="focus-hero-quote-card">
            <p>“A focused mind builds a happier you.”</p>
            <Sprout size={16} color="#16a34a" />
          </div>
        </div>
      </section>

      {error && <p className="error-msg">{error}</p>}

      {/* Overview Top 3-Column Row */}
      <div className="focus-top-grid">
        {/* Your Focus Progress */}
        <div className="bento-card">
          <div className="bento-section-title">
            <h3>
              <BarChart3 size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              Your Focus Progress
            </h3>
            <span className="ritual-week-pill">This Week</span>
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
                <strong>{focusScore}%</strong>
                <span>Focus Score</span>
              </div>
            </div>

            <div className="rituals-progress-stats">
              <div className="rituals-stat-item">
                <span className="rituals-stat-icon green">
                  <Brain size={14} />
                </span>
                <div>
                  <strong>{current.dailyGoal}</strong>
                  <span className="muted">Daily Target</span>
                </div>
              </div>
              <div className="rituals-stat-item">
                <span className="rituals-stat-icon green">
                  <Check size={14} />
                </span>
                <div>
                  <strong>
                    {completedQuests} / {allQuests.length}
                  </strong>
                  <span className="muted">Quests Done</span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <svg viewBox="0 0 420 84" width="100%" height="84">
              <defs>
                <linearGradient id="focusAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(92, 196, 62, 0.3)" />
                  <stop offset="100%" stopColor="rgba(92, 196, 62, 0.02)" />
                </linearGradient>
              </defs>
              <polygon points={sparkArea} fill="url(#focusAreaGrad)" />
              <polyline
                points={sparkPoints}
                fill="none"
                stroke="#5cc43e"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {sparkValues.map((v, i) => (
                <circle
                  key={i}
                  cx={24 + i * 62}
                  cy={72 - (v / 100) * 52}
                  r={i === 6 ? 4.5 : 3}
                  fill={i === 6 ? '#0b221a' : '#5cc43e'}
                />
              ))}
            </svg>
            <div className="rituals-days-row" style={{ padding: '0 0.75rem' }}>
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Focus Streak */}
        <div className="bento-card" style={{ alignItems: 'center', justifyContent: 'space-between', textAlign: 'center' }}>
          <div className="bento-section-title" style={{ width: '100%' }}>
            <h3>
              <Flame size={16} style={{ verticalAlign: 'middle', marginRight: 6, color: '#16a34a' }} />
              Focus Streak
            </h3>
          </div>
          <div className="rituals-ring-wrap" style={{ width: 120, height: 120 }}>
            <svg width="120" height="120" viewBox="0 0 112 112">
              <circle cx="56" cy="56" r={radius} className="rituals-ring-bg" />
              <circle
                cx="56"
                cy="56"
                r={radius}
                className="rituals-ring-fill"
                strokeDasharray={circumference}
                strokeDashoffset={streakDashoffset}
              />
            </svg>
            <div className="rituals-ring-center">
              <strong style={{ fontSize: '1.6rem' }}>{learningStreak}</strong>
              <span>Days</span>
            </div>
          </div>
          <span className="muted">Keep going!</span>
        </div>

        {/* Focus Tips */}
        <div className="bento-card">
          <div className="bento-section-title">
            <h3>
              <Lightbulb size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              Focus Tips
            </h3>
          </div>
          <div className="nourish-tip-box">
            <Sprout size={28} color="#5cc43e" />
            <p>“{FOCUS_TIPS[tipIndex]}”</p>
          </div>
          <div className="nourish-tip-dots">
            {FOCUS_TIPS.map((_, idx) => (
              <button
                key={idx}
                type="button"
                className={tipIndex === idx ? 'active' : ''}
                onClick={() => setTipIndex(idx)}
                aria-label={`Tip ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Focus Timer + Quests */}
      <div className="bento-main-grid" style={{ alignItems: 'stretch' }}>
        <div className="bento-card">
          <div className="bento-section-title">
            <h3>Today's Study Quests</h3>
            <button
              type="button"
              className={added[current.habit] ? 'btn-secondary' : 'ritual-mini-btn accent'}
              onClick={() => handleAddHabit(current.habit)}
              disabled={added[current.habit]}
            >
              {added[current.habit] ? <><Check size={13} /> Added to Rituals</> : <><Plus size={13} /> Add Habit</>}
            </button>
          </div>
          <form onSubmit={handleAddQuest} className="add-habit-form">
            <input
              type="text"
              value={newQuest}
              onChange={(e) => setNewQuest(e.target.value)}
              placeholder="Add your own study quest..."
              required
            />
            <button type="submit" className="rituals-new-btn">
              <Plus size={16} /> Add Quest
            </button>
          </form>
          <ul className="habit-list">
            {allQuests.map((q, idx) => {
              const done = !!checked[idx];
              return (
                <li key={idx} className={`habit-item ${done ? 'done' : ''}`}>
                  <button
                    type="button"
                    className="habit-toggle"
                    onClick={() => setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                  >
                    {done ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                  </button>
                  <div className="habit-info">
                    <span className="habit-meta">Quest {idx + 1}</span>
                    <span className="habit-title">{q}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="bento-sidebar">
          <div className="bento-card">
            <span className="bento-label">
              <Timer size={14} /> Focus Timer
            </span>
            <input
              type="text"
              className="bento-value"
              value={formatTime(secondsLeft)}
              disabled={running}
              onChange={(e) => {
                const raw = e.target.value.trim();
                if (/^\d+$/.test(raw)) {
                  const mins = Math.max(1, Math.min(180, Number(raw)));
                  setTimerMins(mins);
                  setSecondsLeft(mins * 60);
                } else if (/^(\d+):(\d{1,2})$/.test(raw)) {
                  const [, m, s] = raw.match(/^(\d+):(\d{1,2})$/);
                  const total = Math.max(1, Number(m) * 60 + Math.min(59, Number(s)));
                  setTimerMins(Math.max(1, Math.ceil(total / 60)));
                  setSecondsLeft(total);
                }
              }}
              title="Click to edit time (MM:SS or minutes)"
              style={{
                background: 'transparent',
                border: 'none',
                padding: 0,
                width: '100%',
                outline: 'none',
                fontSize: '2.1rem',
                cursor: running ? 'default' : 'text',
              }}
            />
            <div style={{ display: 'flex', gap: '0.45rem' }}>
              <button
                type="button"
                className="rituals-new-btn"
                onClick={() => setRunning((r) => !r)}
              >
                {running ? <Pause size={15} /> : <Play size={15} />}
                {running ? 'Pause' : 'Start'}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setRunning(false);
                  setSecondsLeft(timerMins * 60);
                }}
              >
                <RotateCcw size={15} />
              </button>
            </div>
          </div>

          <div className="rituals-quote-banner">
            <p>“A focused you, a fulfilled you.”</p>
            <span>Complete your quests to keep your streak growing.</span>
          </div>
        </div>
      </div>

      {/* Focus Activities Row */}
      <div className="bento-card">
        <div className="bento-section-title">
          <h3>
            <Star size={16} style={{ verticalAlign: 'middle', marginRight: 6, color: '#0b221a' }} />
            Focus Activities
          </h3>
          <button
            type="button"
            className="profile-link-btn"
            style={{ fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: 3 }}
            onClick={() => setSubTab('sessions')}
          >
            View All <ArrowRight size={13} />
          </button>
        </div>
        <div className="nourish-foods-row">
          {FOCUS_ACTIVITIES.map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.label}
                type="button"
                className="move-cat-chip"
                onClick={() => setSubTab(act.tab)}
              >
                <div className="move-cat-icon">
                  <Icon size={22} />
                </div>
                <strong>{act.label}</strong>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
