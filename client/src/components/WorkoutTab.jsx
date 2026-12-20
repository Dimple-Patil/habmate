import { useEffect, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  Circle,
  Dumbbell,
  Flame,
  HeartPulse,
  Leaf,
  Lightbulb,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Star,
  Timer,
  Trash2,
} from 'lucide-react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

const WORKOUT_PLANS = {
  'Fat Burn': {
    '15 min': {
      mins: 15,
      burnNum: 160,
      burn: '140 – 180 kcal',
      level: 'Intermediate',
      exercises: [
        'Jumping Jacks — 3 × 45 sec',
        'High Knees — 3 × 30 sec',
        'Mountain Climbers — 3 × 30 sec',
        'Burpees — 3 × 10 reps',
      ],
      habit: '15-Min HIIT Fat Burn',
    },
    '30 min': {
      mins: 30,
      burnNum: 315,
      burn: '280 – 350 kcal',
      level: 'Intense',
      exercises: [
        'Brisk Warm-up Walk / Jog — 5 min',
        'Jump Squats — 4 × 15 reps',
        'Mountain Climbers — 4 × 40 sec',
        'Burpees — 4 × 12 reps',
        'Plank Jacks — 3 × 40 sec',
      ],
      habit: '30-Min Cardio Circuit',
    },
  },
  Strength: {
    '15 min': {
      mins: 15,
      burnNum: 115,
      burn: '100 – 130 kcal',
      level: 'Beginner',
      exercises: [
        'Push-ups — 3 × 12 reps',
        'Bodyweight Squats — 3 × 15 reps',
        'Lunges — 3 × 10 each leg',
        'Forearm Plank — 3 × 45 sec',
      ],
      habit: '15-Min Strength Core',
    },
    '30 min': {
      mins: 30,
      burnNum: 240,
      burn: '210 – 270 kcal',
      level: 'Intermediate',
      exercises: [
        'Push-ups (or Incline) — 4 × 15 reps',
        'Goblet / Bodyweight Squats — 4 × 20 reps',
        'Walking Lunges — 3 × 12 each leg',
        'Glute Bridges — 3 × 15 reps',
        'Plank + Side Plank — 3 × 45 sec',
      ],
      habit: '30-Min Full Body Strength',
    },
  },
  'Flexibility & Recovery': {
    '15 min': {
      mins: 15,
      burnNum: 55,
      burn: '45 – 65 kcal',
      level: 'All Levels',
      exercises: [
        'Cat-Cow Stretch — 2 min',
        'Child’s Pose — 2 min',
        'Downward Dog — 3 × 45 sec',
        'Seated Hamstring Stretch — 2 min',
      ],
      habit: '15-Min Mobility Stretch',
    },
    '30 min': {
      mins: 30,
      burnNum: 105,
      burn: '90 – 120 kcal',
      level: 'All Levels',
      exercises: [
        'Sun Salutations — 5 rounds',
        'Pigeon Pose (Hip Opener) — 2 min each side',
        'Thoracic Spine Twist — 2 min each side',
        'Deep Breathing & Savasana — 5 min',
      ],
      habit: '30-Min Yoga & Recovery',
    },
  },
};

const CATEGORIES = [
  { label: 'Yoga', icon: Leaf, goal: 'Flexibility & Recovery', dur: '30 min' },
  { label: 'HIIT', icon: Flame, goal: 'Fat Burn', dur: '15 min' },
  { label: 'Strength', icon: Dumbbell, goal: 'Strength', dur: '30 min' },
  { label: 'Cardio', icon: HeartPulse, goal: 'Fat Burn', dur: '30 min' },
  { label: 'Stretching', icon: Activity, goal: 'Flexibility & Recovery', dur: '15 min' },
];

function formatTime(totalSeconds) {
  const m = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const s = String(totalSeconds % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export default function WorkoutTab() {
  const { updateXp } = useAuth();
  const [subTab, setSubTab] = useState('overview'); // overview | workouts | tracker | exercises
  const [goal, setGoal] = useState('Fat Burn');
  const [duration, setDuration] = useState('15 min');
  const [checkedSteps, setCheckedSteps] = useState({});
  const [timerMins, setTimerMins] = useState(15);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  const [workouts, setWorkouts] = useState([]);
  const [customTitle, setCustomTitle] = useState('');
  const [customMins, setCustomMins] = useState('20');
  const [customBurn, setCustomBurn] = useState('');
  const [added, setAdded] = useState({});
  const [error, setError] = useState('');

  const plan = WORKOUT_PLANS[goal][duration];

  useEffect(() => {
    apiRequest('/workouts')
      .then((data) => setWorkouts(data.workouts))
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    setTimerRunning(false);
    setTimerMins(plan.mins);
    setSecondsLeft(plan.mins * 60);
    setCheckedSteps({});
  }, [goal, duration, plan.mins]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  function toggleStep(idx) {
    setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  }

  async function handleLogWorkout(title, mins, burn) {
    setError('');
    try {
      const data = await apiRequest('/workouts', {
        method: 'POST',
        body: JSON.stringify({
          title,
          duration_mins: Number(mins) || 15,
          calories_burned: Number(burn) || 0,
        }),
      });
      setWorkouts((prev) => [data.workout, ...prev]);
      if (typeof data.xp === 'number') {
        updateXp(data.xp);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCustomSubmit(e) {
    e.preventDefault();
    if (!customTitle.trim()) return;
    await handleLogWorkout(customTitle.trim(), customMins, customBurn);
    setCustomTitle('');
    setCustomBurn('');
  }

  async function handleDeleteWorkout(id) {
    try {
      await apiRequest(`/workouts/${id}`, { method: 'DELETE' });
      setWorkouts((prev) => prev.filter((w) => w.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddHabit(title) {
    setError('');
    try {
      await apiRequest('/habits', {
        method: 'POST',
        body: JSON.stringify({ title, category: 'Health' }),
      });
      setAdded((prev) => ({ ...prev, [title]: true }));
    } catch (err) {
      setError(err.message);
    }
  }

  const totalMins = workouts.reduce((sum, w) => sum + (w.duration_mins || 0), 0);
  const totalCalories = workouts.reduce((sum, w) => sum + (w.calories_burned || 0), 0);
  const weeklyGoalWorkouts = 5;
  const activityPct = Math.min(100, Math.round((workouts.length / weeklyGoalWorkouts) * 100));

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (activityPct / 100) * circumference;

  // Build simple 7-day trend points from logged workouts
  const dayBuckets = [0, 0, 0, 0, 0, 0, 0];
  workouts.forEach((w) => {
    const d = w.workout_date ? new Date(w.workout_date) : new Date();
    const idx = d.getDay() === 0 ? 6 : d.getDay() - 1;
    dayBuckets[idx] += w.duration_mins || 0;
  });
  const maxMins = Math.max(30, ...dayBuckets);
  const chartCoords = dayBuckets.map((val, i) => ({
    x: 24 + i * 62,
    y: 120 - (val / maxMins) * 85,
    val,
  }));
  const linePoints = chartCoords.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPoints = `24,128 ${linePoints} 396,128`;

  return (
    <div className="rituals-page">
      {/* Hero Banner */}
      <section className="move-hero">
        <div className="rituals-hero-left">
          <div className="rituals-title-row">
            <Activity size={34} color="#5cc43e" />
            <h1>Move</h1>
          </div>
          <p className="muted rituals-subtitle">
            Get active, feel alive. Move towards a healthier, happier you.
          </p>
          <div className="rituals-hero-actions">
            <select value={goal} onChange={(e) => setGoal(e.target.value)} className="nourish-select">
              <option value="Fat Burn">Goal: Fat Burn</option>
              <option value="Strength">Goal: Strength</option>
              <option value="Flexibility & Recovery">Goal: Flexibility & Recovery</option>
            </select>
            <select value={duration} onChange={(e) => setDuration(e.target.value)} className="nourish-select">
              <option value="15 min">Duration: 15 min</option>
              <option value="30 min">Duration: 30 min</option>
            </select>
            <span className="streak-chip">{workouts.length} this week</span>
          </div>
        </div>

        <img
          src="/habmate-move-banner.jpg"
          alt="Movement is medicine"
          className="move-hero-banner-img"
        />
      </section>

      {/* Sub-navigation Pills */}
      <div className="rituals-filters">
        {[
          { key: 'overview', label: 'Overview' },
          { key: 'workouts', label: 'Workouts' },
          { key: 'tracker', label: 'Activity Tracker' },
          { key: 'exercises', label: 'Exercises' },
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

      {error && <p className="error-msg">{error}</p>}

      {/* Overview Top 2-Column Row */}
      {(subTab === 'overview' || subTab === 'tracker') && (
        <div className="move-top-grid">
          <div className="bento-card">
            <div className="bento-section-title">
              <h3>
                <BarChart3 size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                Your Activity Progress
              </h3>
              <span className="ritual-week-pill">This Week</span>
            </div>
            <div style={{ width: '100%', overflowX: 'auto' }}>
              <svg viewBox="0 0 420 142" width="100%" height="142">
                <defs>
                  <linearGradient id="moveAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(92, 196, 62, 0.35)" />
                    <stop offset="100%" stopColor="rgba(92, 196, 62, 0.02)" />
                  </linearGradient>
                </defs>
                <polygon points={areaPoints} fill="url(#moveAreaGrad)" />
                <polyline
                  points={linePoints}
                  fill="none"
                  stroke="#5cc43e"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {chartCoords.map((p, i) => (
                  <circle
                    key={i}
                    cx={p.x}
                    cy={p.y}
                    r={p.val > 0 ? 4.5 : 3}
                    fill={p.val > 0 ? '#0b221a' : '#5cc43e'}
                  />
                ))}
              </svg>
              <div className="rituals-days-row" style={{ padding: '0 1rem' }}>
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="bento-card">
            <div className="bento-section-title">
              <h3>
                <Flame size={16} style={{ verticalAlign: 'middle', marginRight: 6, color: '#16a34a' }} />
                Daily Activity
              </h3>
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
                  <strong>{activityPct}%</strong>
                  <span>Goal Achieved</span>
                </div>
              </div>

              <div className="rituals-progress-stats">
                <div className="rituals-stat-item">
                  <span className="rituals-stat-icon green">
                    <Dumbbell size={14} />
                  </span>
                  <div>
                    <strong>{workouts.length} / {weeklyGoalWorkouts}</strong>
                    <span className="muted">Workouts</span>
                  </div>
                </div>
                <div className="rituals-stat-item">
                  <span className="rituals-stat-icon amber">
                    <Flame size={14} />
                  </span>
                  <div>
                    <strong>{totalCalories} kcal</strong>
                    <span className="muted">Calories</span>
                  </div>
                </div>
                <div className="rituals-stat-item">
                  <span className="rituals-stat-icon blue">
                    <Timer size={14} />
                  </span>
                  <div>
                    <strong>{totalMins} min</strong>
                    <span className="muted">Active Time</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Overview Bottom 2-Column Row: Categories & Recommendation */}
      {subTab === 'overview' && (
        <div className="move-bottom-grid">
          <div className="bento-card">
            <div className="bento-section-title">
              <h3>
                <Star size={16} style={{ verticalAlign: 'middle', marginRight: 6, color: '#0b221a' }} />
                Workout Categories
              </h3>
              <button
                type="button"
                className="profile-link-btn"
                style={{ fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: 3 }}
                onClick={() => setSubTab('exercises')}
              >
                View All <ArrowRight size={13} />
              </button>
            </div>
            <div className="nourish-foods-row">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const isActive = goal === cat.goal && duration === cat.dur;
                return (
                  <button
                    key={cat.label}
                    type="button"
                    className={`move-cat-chip ${isActive ? 'active' : ''}`}
                    onClick={() => {
                      setGoal(cat.goal);
                      setDuration(cat.dur);
                    }}
                  >
                    <div className="move-cat-icon">
                      <Icon size={22} />
                    </div>
                    <strong>{cat.label}</strong>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bento-card">
            <h3>
              <Lightbulb size={16} style={{ verticalAlign: 'middle', marginRight: 6, color: '#16a34a' }} />
              Today's Recommendation
            </h3>
            <div className="move-rec-box">
              <div className="move-rec-info">
                <strong>{goal} Routine</strong>
                <span className="muted">
                  <Timer size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  {duration} • {plan.level} • {plan.burn}
                </span>
                <button
                  type="button"
                  className="rituals-new-btn"
                  style={{ width: 'fit-content', padding: '0.55rem 1.2rem', marginTop: '0.35rem' }}
                  onClick={() => setSubTab('workouts')}
                >
                  Start Workout <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Workouts Timer & Routine Checklist */}
      {(subTab === 'workouts' || subTab === 'exercises') && (
        <div className="bento-top-grid">
          <div className="bento-card">
            <span className="bento-label">
              <Timer size={14} /> Workout Timer
            </span>
            <input
              type="text"
              className="bento-value"
              value={formatTime(secondsLeft)}
              disabled={timerRunning}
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
                cursor: timerRunning ? 'default' : 'text',
              }}
            />
            <div style={{ display: 'flex', gap: '0.45rem' }}>
              <button
                type="button"
                className="rituals-new-btn"
                style={{ padding: '0.5rem 1.1rem' }}
                onClick={() => setTimerRunning((r) => !r)}
              >
                {timerRunning ? <Pause size={15} /> : <Play size={15} />}
                {timerRunning ? 'Pause' : 'Start'}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setTimerRunning(false);
                  setSecondsLeft(timerMins * 60);
                }}
              >
                <RotateCcw size={15} />
              </button>
            </div>
          </div>

          <div className="bento-card">
            <span className="bento-label">
              <Flame size={14} /> Est. Burn
            </span>
            <strong className="bento-value">{plan.burn}</strong>
            <button
              type="button"
              className="btn-primary"
              onClick={() => handleLogWorkout(`${goal} (${duration})`, plan.mins, plan.burnNum)}
            >
              <Check size={15} /> Complete Workout (+15 XP)
            </button>
          </div>

          <div className="bento-card">
            <span className="bento-label">Add as Ritual</span>
            <button
              type="button"
              className={added[plan.habit] ? 'btn-secondary' : 'btn-primary'}
              onClick={() => handleAddHabit(plan.habit)}
              disabled={added[plan.habit]}
            >
              {added[plan.habit] ? (
                <>
                  <Check size={15} /> Added to Rituals
                </>
              ) : (
                <>
                  <Plus size={15} /> {plan.habit}
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Routine + Custom Workout Logger */}
      {(subTab === 'workouts' || subTab === 'exercises' || subTab === 'tracker') && (
        <div className="bento-main-grid">
          <div className="bento-card">
            <h3>
              {goal} Routine ({duration})
            </h3>
            <ul className="habit-list">
              {plan.exercises.map((ex, idx) => {
                const done = !!checkedSteps[idx];
                return (
                  <li key={idx} className={`habit-item ${done ? 'done' : ''}`}>
                    <button
                      type="button"
                      className="habit-toggle"
                      onClick={() => toggleStep(idx)}
                    >
                      {done ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                    </button>
                    <div className="habit-info">
                      <span className="habit-meta">Step {idx + 1}</span>
                      <span className="habit-title">{ex}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="bento-sidebar">
            <div className="bento-card">
              <h3>Log Custom Workout</h3>
              <form onSubmit={handleCustomSubmit} className="auth-form">
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="e.g., 5km Run, Gym Push Day"
                  required
                />
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="number"
                    min="1"
                    value={customMins}
                    onChange={(e) => setCustomMins(e.target.value)}
                    placeholder="Mins"
                    style={{ width: '50%' }}
                  />
                  <input
                    type="number"
                    min="0"
                    value={customBurn}
                    onChange={(e) => setCustomBurn(e.target.value)}
                    placeholder="kcal"
                    style={{ width: '50%' }}
                  />
                </div>
                <button type="submit" className="rituals-new-btn" style={{ width: '100%', justifyContent: 'center' }}>
                  <Plus size={16} /> Log (+15 XP)
                </button>
              </form>
            </div>

            <div className="bento-card">
              <h3>Recent Workouts (7d)</h3>
              {workouts.length === 0 ? (
                <p className="muted">No workouts logged this week yet.</p>
              ) : (
                <ul className="habit-list">
                  {workouts.map((w) => (
                    <li key={w.id} className="habit-item">
                      <div className="habit-info">
                        <span className="habit-title">{w.title}</span>
                        <span className="habit-meta">
                          {w.duration_mins} min • {w.calories_burned} kcal
                        </span>
                      </div>
                      <button
                        type="button"
                        className="btn-icon danger"
                        onClick={() => handleDeleteWorkout(w.id)}
                        aria-label="Delete workout"
                      >
                        <Trash2 size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
