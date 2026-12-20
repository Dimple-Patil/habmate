import { useEffect, useState } from 'react';
import {
  BarChart3,
  BedDouble,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  Headphones,
  Leaf,
  Lightbulb,
  MonitorOff,
  Moon,
  Plus,
  Sparkles,
  Star,
  Target,
  Wind,
} from 'lucide-react';
import { apiRequest } from '../api';

const WIND_DOWN_STEPS = [
  'Dim room lights & switch phone to Night Mode',
  'No caffeine or heavy meals',
  '10-min light stretch or deep breathing',
  'Read 10 pages or journal tomorrow’s top 3 priorities',
];

const SLEEP_TIPS = [
  { icon: BedDouble, text: 'Stick to a consistent sleep schedule.' },
  { icon: MonitorOff, text: 'Avoid screens 45 minutes before bed.' },
  { icon: Leaf, text: 'Create a calming bedtime routine.' },
];

const SLEEP_ACTIVITIES = [
  { label: 'Sleep Tracker', icon: Moon, tab: 'tracker' },
  { label: 'Relaxation Audio', icon: Headphones, tab: 'overview' },
  { label: 'Breathing Exercise', icon: Wind, tab: 'winddown' },
  { label: 'Wind Down', icon: Sparkles, tab: 'winddown' },
  { label: 'Meditation', icon: Leaf, tab: 'winddown' },
];

function subtractMinutes(timeStr, minsToSubtract) {
  const [h, m] = timeStr.split(':').map(Number);
  let total = h * 60 + m - minsToSubtract;
  while (total < 0) total += 24 * 60;
  total %= 24 * 60;
  const hh = Math.floor(total / 60);
  const mm = total % 60;
  const period = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12}:${String(mm).padStart(2, '0')} ${period}`;
}

function CircularTimePickerModal({ timeStr, onConfirm, onClose }) {
  const [initH, initM] = timeStr.split(':').map(Number);
  const [isPM, setIsPM] = useState(initH >= 12);
  const [hour12, setHour12] = useState(initH % 12 === 0 ? 12 : initH % 12);
  const [minute, setMinute] = useState(initM);
  const [mode, setMode] = useState('hour');

  const numbers =
    mode === 'hour'
      ? [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
      : [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

  const selectedVal = mode === 'hour' ? hour12 : minute;
  const angle = mode === 'hour' ? (hour12 % 12) * 30 : minute * 6;

  function handleSave() {
    let h24 = hour12 % 12;
    if (isPM) h24 += 12;
    const formatted = `${String(h24).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
    onConfirm(formatted);
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: 340, alignItems: 'center' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header" style={{ width: '100%' }}>
          <h3>Pick Wake-up Time</h3>
          <div style={{ display: 'flex', gap: '0.35rem' }}>
            <button
              type="button"
              className={!isPM ? 'rituals-filter-pill active' : 'rituals-filter-pill'}
              style={{ padding: '0.25rem 0.65rem', fontSize: '0.78rem' }}
              onClick={() => setIsPM(false)}
            >
              AM
            </button>
            <button
              type="button"
              className={isPM ? 'rituals-filter-pill active' : 'rituals-filter-pill'}
              style={{ padding: '0.25rem 0.65rem', fontSize: '0.78rem' }}
              onClick={() => setIsPM(true)}
            >
              PM
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '1.8rem', fontWeight: 800 }}>
          <button
            type="button"
            className={mode === 'hour' ? 'rituals-filter-pill active' : 'rituals-filter-pill'}
            style={{ fontSize: '1.35rem', padding: '0.3rem 0.75rem' }}
            onClick={() => setMode('hour')}
          >
            {String(hour12).padStart(2, '0')}
          </button>
          <span>:</span>
          <button
            type="button"
            className={mode === 'minute' ? 'rituals-filter-pill active' : 'rituals-filter-pill'}
            style={{ fontSize: '1.35rem', padding: '0.3rem 0.75rem' }}
            onClick={() => setMode('minute')}
          >
            {String(minute).padStart(2, '0')}
          </button>
        </div>

        <div
          style={{
            position: 'relative',
            width: 220,
            height: 220,
            borderRadius: '50%',
            background: 'rgba(220, 239, 220, 0.55)',
            border: '2px solid rgba(92, 196, 62, 0.45)',
          }}
        >
          <svg
            width="220"
            height="220"
            viewBox="0 0 220 220"
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          >
            <line
              x1="110"
              y1="110"
              x2="110"
              y2="34"
              stroke="#16a34a"
              strokeWidth="2.5"
              strokeLinecap="round"
              transform={`rotate(${angle} 110 110)`}
            />
            <circle cx="110" cy="110" r="4.5" fill="#0b221a" />
          </svg>
          {numbers.map((num, idx) => {
            const rad = ((idx * 30 - 90) * Math.PI) / 180;
            const r = 82;
            const x = 110 + r * Math.cos(rad);
            const y = 110 + r * Math.sin(rad);
            const isSelected = selectedVal === num;
            return (
              <button
                key={num}
                type="button"
                onClick={() => {
                  if (mode === 'hour') {
                    setHour12(num);
                    setMode('minute');
                  } else {
                    setMinute(num);
                  }
                }}
                style={{
                  position: 'absolute',
                  left: x - 17,
                  top: y - 17,
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  background: isSelected ? '#0b221a' : 'transparent',
                  color: isSelected ? '#ffffff' : '#0b221a',
                }}
              >
                {mode === 'minute' ? String(num).padStart(2, '0') : num}
              </button>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', width: '100%' }}>
          <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="rituals-new-btn"
            style={{ flex: 1, justifyContent: 'center' }}
            onClick={handleSave}
          >
            Set Time
          </button>
        </div>
      </div>
    </div>
  );
}

export default function SleepTab() {
  const [subTab, setSubTab] = useState('overview'); // overview | tracker | winddown
  const [wakeTime, setWakeTime] = useState('06:30');
  const [sleepHours, setSleepHours] = useState(8);
  const [checked, setChecked] = useState({});
  const [added, setAdded] = useState({});
  const [showClockPicker, setShowClockPicker] = useState(false);
  const [sleepStreak, setSleepStreak] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/sleep')
      .then((data) => {
        if (data.wake_time) setWakeTime(data.wake_time);
        if (data.sleep_hours) setSleepHours(data.sleep_hours);
      })
      .catch(() => {});

    apiRequest('/habits')
      .then((data) => {
        const sleepHabits = data.habits.filter(
          (h) => h.category === 'Mindfulness' || h.title.toLowerCase().includes('sleep')
        );
        const maxStreak = sleepHabits.reduce((m, h) => Math.max(m, h.streak || 0), 0);
        setSleepStreak(maxStreak);
      })
      .catch(() => {});
  }, []);

  function updateSettings(nextWake, nextHours) {
    setWakeTime(nextWake);
    setSleepHours(nextHours);
    apiRequest('/sleep', {
      method: 'PUT',
      body: JSON.stringify({ wake_time: nextWake, sleep_hours: nextHours }),
    }).catch(() => {});
  }

  const bedtime = subtractMinutes(wakeTime, sleepHours * 60);
  const windDownStart = subtractMinutes(wakeTime, sleepHours * 60 + 45);
  const habitTitle = `Sleep ${sleepHours}h (Bed by ${bedtime})`;

  async function handleAddHabit(title) {
    setError('');
    try {
      await apiRequest('/habits', {
        method: 'POST',
        body: JSON.stringify({ title, category: 'Mindfulness' }),
      });
      setAdded((prev) => ({ ...prev, [title]: true }));
    } catch (err) {
      setError(err.message);
    }
  }

  const completedSteps = WIND_DOWN_STEPS.filter((_, idx) => !!checked[idx]).length;
  const routinePct = Math.round((completedSteps / WIND_DOWN_STEPS.length) * 100);
  const goalPct = Math.min(100, Math.round((sleepHours / 8) * 100));
  const combinedPct = completedSteps > 0 ? Math.round((goalPct + routinePct) / 2) : goalPct;

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (combinedPct / 100) * circumference;
  const streakPct = Math.min(100, Math.round((sleepStreak / 7) * 100));
  const streakDashoffset = circumference - (streakPct / 100) * circumference;

  const sparkValues = [6.5, 7.2, 6.8, 7.5, 7.0, 7.8, sleepHours];
  const sparkPoints = sparkValues
    .map((v, i) => `${24 + i * 62},${72 - (Math.min(10, v) / 10) * 52}`)
    .join(' ');
  const sparkArea = `24,80 ${sparkPoints} 396,80`;

  return (
    <div className="rituals-page">
      {/* Hero Banner */}
      <section className="move-hero">
        <div className="rituals-hero-left">
          <div className="rituals-title-row">
            <BedDouble size={34} color="#5cc43e" />
            <h1>Rest</h1>
          </div>
          <p className="muted rituals-subtitle">
            Rest well. Recharge more. Live better.
          </p>
          <div className="rituals-filters" style={{ marginTop: '0.25rem' }}>
            {[
              { key: 'overview', label: 'Overview' },
              { key: 'tracker', label: 'Sleep Planner' },
              { key: 'winddown', label: 'Wind Down' },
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
            src="/habmate-rest-banner.jpg"
            alt="Restful bedroom"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <div className="focus-hero-quote-card">
            <p>“A well-rested mind is a happier mind.”</p>
            <Moon size={16} color="#16a34a" />
          </div>
        </div>
      </section>

      {error && <p className="error-msg">{error}</p>}

      {/* 3-Column Overview Row */}
      <div className="focus-top-grid">
        {/* Sleep Overview */}
        <div className="bento-card">
          <div className="bento-section-title">
            <h3>
              <BarChart3 size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              Sleep Overview
            </h3>
            <span className="ritual-week-pill">Target Schedule</span>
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
                <strong>{combinedPct}%</strong>
                <span>Goal Met</span>
              </div>
            </div>

            <div className="rituals-progress-stats">
              <div className="rituals-stat-item">
                <span className="rituals-stat-icon green">
                  <Moon size={14} />
                </span>
                <div>
                  <strong>{bedtime}</strong>
                  <span className="muted">Ideal Bedtime</span>
                </div>
              </div>
              <div className="rituals-stat-item">
                <span className="rituals-stat-icon green">
                  <Sparkles size={14} />
                </span>
                <div>
                  <strong>{windDownStart}</strong>
                  <span className="muted">Start Wind-Down</span>
                </div>
              </div>
              <div className="rituals-stat-item">
                <span className="rituals-stat-icon blue">
                  <Clock size={14} />
                </span>
                <div>
                  <strong>{sleepHours}h Target</strong>
                  <span className="muted">Wake at {subtractMinutes(wakeTime, 0)}</span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <svg viewBox="0 0 420 84" width="100%" height="84">
              <defs>
                <linearGradient id="restAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(92, 196, 62, 0.3)" />
                  <stop offset="100%" stopColor="rgba(92, 196, 62, 0.02)" />
                </linearGradient>
              </defs>
              <polygon points={sparkArea} fill="url(#restAreaGrad)" />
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
                  cy={72 - (Math.min(10, v) / 10) * 52}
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

        {/* Rest Streak */}
        <div className="bento-card" style={{ alignItems: 'center', justifyContent: 'space-between', textAlign: 'center' }}>
          <div className="bento-section-title" style={{ width: '100%' }}>
            <h3>
              <Flame size={16} style={{ verticalAlign: 'middle', marginRight: 6, color: '#16a34a' }} />
              Rest Streak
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
              <strong style={{ fontSize: '1.6rem' }}>{sleepStreak}</strong>
              <span>Days</span>
            </div>
          </div>
          <span className="muted">Keep it going!</span>
        </div>

        {/* Sleep Tips */}
        <div className="bento-card">
          <h3>
            <Lightbulb size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            Sleep Tips
          </h3>
          <ul className="nourish-meal-preview">
            {SLEEP_TIPS.map((tip) => {
              const Icon = tip.icon;
              return (
                <li key={tip.text} className="nourish-meal-row">
                  <div className="nourish-meal-dot">
                    <Icon size={15} />
                  </div>
                  <span style={{ fontSize: '0.84rem', color: 'var(--forest)', fontWeight: 500 }}>
                    {tip.text}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Wake-up Schedule Controls + Wind-Down Checklist */}
      <div className="bento-main-grid" style={{ alignItems: 'stretch' }}>
        <div className="bento-card">
          <div className="bento-section-title">
            <h3>Evening Wind-Down Checklist</h3>
            <span className="ritual-week-pill">
              {completedSteps} / {WIND_DOWN_STEPS.length} done
            </span>
          </div>
          <ul className="habit-list">
            {WIND_DOWN_STEPS.map((step, idx) => {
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
                    <span className="habit-meta">Step {idx + 1}</span>
                    <span className="habit-title">{step}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="bento-sidebar">
          <div className="bento-card">
            <h3>
              <Moon size={16} style={{ verticalAlign: 'middle', marginRight: 6, color: '#16a34a' }} />
              Sleep Schedule
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--muted)', fontSize: '0.88rem' }}>
                Wake-up Time
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowClockPicker(true)}
                >
                  {subtractMinutes(wakeTime, 0)}
                </button>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--muted)', fontSize: '0.88rem' }}>
                Target Sleep (hrs)
                <input
                  type="number"
                  min="1"
                  max="16"
                  value={sleepHours}
                  onChange={(e) =>
                    updateSettings(wakeTime, Math.max(1, Math.min(16, Number(e.target.value) || 8)))
                  }
                  style={{ width: 85 }}
                />
              </label>
              <button
                type="button"
                className={added[habitTitle] ? 'btn-secondary' : 'rituals-new-btn'}
                style={{ width: '100%', justifyContent: 'center' }}
                onClick={() => handleAddHabit(habitTitle)}
                disabled={added[habitTitle]}
              >
                {added[habitTitle] ? (
                  <>
                    <Check size={15} /> Added to Rituals
                  </>
                ) : (
                  <>
                    <Plus size={15} /> Add Sleep Ritual
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="rituals-quote-banner">
            <p>“Rest today, for a brighter tomorrow.”</p>
            <span>Consistent sleep fuels every habit you build.</span>
          </div>
        </div>
      </div>

      {/* Sleep Activities Row */}
      <div className="bento-card">
        <div className="bento-section-title">
          <h3>
            <Star size={16} style={{ verticalAlign: 'middle', marginRight: 6, color: '#0b221a' }} />
            Sleep Activities
          </h3>
          <span className="muted" style={{ fontSize: '0.8rem' }}>
            <Target size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            Get {sleepHours}+ hours of sleep
          </span>
        </div>
        <div className="nourish-foods-row">
          {SLEEP_ACTIVITIES.map((act) => {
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

      {showClockPicker && (
        <CircularTimePickerModal
          timeStr={wakeTime}
          onConfirm={(newTime) => {
            updateSettings(newTime, sleepHours);
            setShowClockPicker(false);
          }}
          onClose={() => setShowClockPicker(false)}
        />
      )}
    </div>
  );
}
