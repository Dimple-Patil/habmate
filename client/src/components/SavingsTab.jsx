import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Check,
  Coins,
  PiggyBank,
  Plus,
  Receipt,
  Sprout,
  Star,
  Target,
  Trash2,
  Wallet,
  Zap,
} from 'lucide-react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

const QUICK_HABITS = ['No Impulse Buying', 'Cook at Home Today', 'Zero Delivery Fees'];

export default function SavingsTab() {
  const { updateXp } = useAuth();
  const [subTab, setSubTab] = useState('overview'); // overview | goals | history
  const [logs, setLogs] = useState([]);
  const [monthlyGoal, setMonthlyGoal] = useState(5000);
  const [editingGoal, setEditingGoal] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [added, setAdded] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/savings')
      .then((data) => setLogs(data.logs))
      .catch((err) => setError(err.message));
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setError('');
    try {
      const data = await apiRequest('/savings', {
        method: 'POST',
        body: JSON.stringify({ title: title.trim(), amount: Number(amount) || 0 }),
      });
      setLogs((prev) => [data.log, ...prev]);
      setTitle('');
      setAmount('');
      if (typeof data.xp === 'number') updateXp(data.xp);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await apiRequest(`/savings/${id}`, { method: 'DELETE' });
      setLogs((prev) => prev.filter((l) => l.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddHabit(habitTitle) {
    try {
      await apiRequest('/habits', {
        method: 'POST',
        body: JSON.stringify({ title: habitTitle, category: 'General' }),
      });
      setAdded((prev) => ({ ...prev, [habitTitle]: true }));
    } catch (err) {
      setError(err.message);
    }
  }

  const monthlyTotal = logs.reduce((sum, l) => sum + (l.amount || 0), 0);
  const goalPct = monthlyGoal > 0 ? Math.min(100, Math.round((monthlyTotal / monthlyGoal) * 100)) : 0;

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (goalPct / 100) * circumference;

  // Build cumulative chart points from logs
  const sorted = [...logs].reverse();
  let running = 0;
  const chartVals = sorted.length > 0
    ? sorted.slice(-7).map((l) => {
        running += l.amount || 0;
        return running;
      })
    : [0, 0, 0, 0, 0, 0, 0];
  while (chartVals.length < 7) chartVals.unshift(0);
  const maxVal = Math.max(monthlyGoal * 0.5, 100, ...chartVals);
  const coords = chartVals.map((v, i) => ({
    x: 18 + i * 36,
    y: 78 - (v / maxVal) * 60,
    v,
  }));
  const linePts = coords.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPts = `18,86 ${linePts} 234,86`;

  return (
    <div className="rituals-page">
      {/* Hero Banner */}
      <section className="move-hero">
        <div className="rituals-hero-left">
          <div className="rituals-title-row">
            <Wallet size={34} color="#5cc43e" />
            <h1>Stash</h1>
          </div>
          <p className="muted rituals-subtitle">
            Save today. Thrive tomorrow.
          </p>
          <div className="rituals-filters" style={{ marginTop: '0.25rem' }}>
            {[
              { key: 'overview', label: 'Overview' },
              { key: 'goals', label: 'Goals' },
              { key: 'history', label: 'History' },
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
            src="/habmate-stash-banner.jpg"
            alt="Savings coin jar"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <div className="focus-hero-quote-card">
            <p>“A little saving goes a long way.”</p>
            <PiggyBank size={16} color="#16a34a" />
          </div>
        </div>
      </section>

      {error && <p className="error-msg">{error}</p>}

      {/* Top 2-Column Row: Savings Overview | Quick Actions */}
      <div className="move-top-grid">
        <div className="bento-card">
          <div className="bento-section-title">
            <h3>
              <BarChart3 size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              Savings Overview
            </h3>
            <span className="ritual-week-pill">This Month</span>
          </div>

          <div className="stash-overview-body">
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
                <strong>{goalPct}%</strong>
                <span>Goal Achieved</span>
              </div>
            </div>

            <div className="rituals-progress-stats">
              <div className="rituals-stat-item">
                <span className="rituals-stat-icon green">
                  <Coins size={14} />
                </span>
                <div>
                  <strong>₹{monthlyTotal.toFixed(0)}</strong>
                  <span className="muted">Saved This Month</span>
                </div>
              </div>
              <div className="rituals-stat-item">
                <span className="rituals-stat-icon green">
                  <Target size={14} />
                </span>
                <div>
                  <strong>₹{monthlyGoal.toLocaleString()}</strong>
                  <span className="muted">Monthly Goal</span>
                </div>
              </div>
              <div className="rituals-stat-item">
                <span className="rituals-stat-icon amber">
                  <Zap size={14} />
                </span>
                <div>
                  <strong>{logs.length} Wins</strong>
                  <span className="muted">+10 XP per log</span>
                </div>
              </div>
            </div>

            <div style={{ flex: 1, minWidth: 160 }}>
              <svg viewBox="0 0 250 92" width="100%" height="92">
                <defs>
                  <linearGradient id="stashAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(92, 196, 62, 0.35)" />
                    <stop offset="100%" stopColor="rgba(92, 196, 62, 0.02)" />
                  </linearGradient>
                </defs>
                <polygon points={areaPts} fill="url(#stashAreaGrad)" />
                <polyline
                  points={linePts}
                  fill="none"
                  stroke="#5cc43e"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {coords.map((p, i) => (
                  <circle
                    key={i}
                    cx={p.x}
                    cy={p.y}
                    r={i === 6 ? 4 : 2.5}
                    fill={i === 6 ? '#0b221a' : '#5cc43e'}
                  />
                ))}
              </svg>
            </div>
          </div>
        </div>

        <div className="bento-card">
          <h3>
            <Zap size={16} style={{ verticalAlign: 'middle', marginRight: 6, color: '#16a34a' }} />
            Quick Actions
          </h3>
          <div className="stash-actions-grid">
            <button
              type="button"
              className="move-cat-chip"
              onClick={() => document.getElementById('stash-title-input')?.focus()}
            >
              <div className="move-cat-icon">
                <Plus size={20} />
              </div>
              <strong>Add to Stash</strong>
            </button>
            <button
              type="button"
              className="move-cat-chip"
              onClick={() => setEditingGoal((v) => !v)}
            >
              <div className="move-cat-icon">
                <PiggyBank size={20} />
              </div>
              <strong>Set Goal</strong>
            </button>
            <button
              type="button"
              className="move-cat-chip"
              onClick={() => setSubTab('history')}
            >
              <div className="move-cat-icon">
                <Receipt size={20} />
              </div>
              <strong>History</strong>
            </button>
            <button
              type="button"
              className="move-cat-chip"
              onClick={() => setSubTab('goals')}
            >
              <div className="move-cat-icon">
                <Target size={20} />
              </div>
              <strong>No-Spend</strong>
            </button>
          </div>
          {editingGoal && (
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.35rem' }}>
              <input
                type="number"
                min="100"
                value={monthlyGoal}
                onChange={(e) => setMonthlyGoal(Math.max(100, Number(e.target.value) || 5000))}
                placeholder="Monthly goal (₹)"
                style={{ flex: 1 }}
              />
              <button
                type="button"
                className="rituals-new-btn"
                style={{ padding: '0.45rem 1rem' }}
                onClick={() => setEditingGoal(false)}
              >
                Done
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Log a No-Spend Win + History */}
      {(subTab === 'overview' || subTab === 'history') && (
        <div className="bento-card">
          <h3>Log a No-Spend Win</h3>
          <form onSubmit={handleAdd} className="add-habit-form">
            <input
              id="stash-title-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Skipped outside coffee, Cooked dinner"
              required
            />
            <input
              type="number"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Saved (₹)"
              style={{ maxWidth: 130 }}
            />
            <button type="submit" className="rituals-new-btn">
              <Plus size={16} /> Log (+10 XP)
            </button>
          </form>

          {logs.length === 0 ? (
            <div className="empty-state">No savings logged this month yet. Log your first win above!</div>
          ) : (
            <ul className="habit-list">
              {logs.map((l) => (
                <li key={l.id} className="habit-item">
                  <div className="habit-info">
                    <span className="habit-title">{l.title}</span>
                    <span className="habit-meta">Saved ₹{l.amount}</span>
                  </div>
                  <span className="xp-reward">+10 XP</span>
                  <button
                    type="button"
                    className="btn-icon danger"
                    onClick={() => handleDelete(l.id)}
                    aria-label="Delete log"
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Bottom Row: Quick-Add No-Spend Habits | Your Goals */}
      {(subTab === 'overview' || subTab === 'goals') && (
        <div className="move-bottom-grid">
          <div className="bento-card">
            <div className="bento-section-title">
              <h3>
                <Star size={16} style={{ verticalAlign: 'middle', marginRight: 6, color: '#0b221a' }} />
                No-Spend Rituals
              </h3>
            </div>
            <div className="bento-top-grid">
              {QUICK_HABITS.map((h) => {
                const isAdded = added[h];
                return (
                  <div key={h} className="ritual-card" style={{ padding: '0.9rem' }}>
                    <strong style={{ fontSize: '0.88rem', color: 'var(--forest)' }}>{h}</strong>
                    <button
                      type="button"
                      className={isAdded ? 'btn-secondary' : 'ritual-mini-btn accent'}
                      style={{ marginTop: 'auto', width: 'fit-content' }}
                      onClick={() => handleAddHabit(h)}
                      disabled={isAdded}
                    >
                      {isAdded ? <><Check size={13} /> Added</> : <><Plus size={13} /> Add to Rituals</>}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bento-card" style={{ justifyContent: 'space-between' }}>
            <h3>
              <Target size={16} style={{ verticalAlign: 'middle', marginRight: 6, color: '#16a34a' }} />
              Your Goals
            </h3>
            <div className="move-rec-box" style={{ justifyContent: 'space-between', gap: '1rem' }}>
              <div style={{ flex: 1 }}>
                <strong>Save ₹{monthlyGoal.toLocaleString()} this month</strong>
                <div className="progress-track" style={{ marginTop: '0.55rem' }}>
                  <div className="progress-fill" style={{ width: `${goalPct}%` }} />
                </div>
                <span className="muted" style={{ fontSize: '0.78rem' }}>{goalPct}% achieved</span>
              </div>
              <div style={{ textAlign: 'center' }}>
                <Sprout size={26} color="#16a34a" />
                <p className="muted" style={{ fontSize: '0.72rem' }}>You're on track!</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
