import { useEffect, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { apiRequest } from '../api';

const PALETTES = ['#a855f7', '#14b8a6', '#22c55e', '#38bdf8', '#f59e0b'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function buildGridDates(weeks = 26) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const totalDays = weeks * 7;
  const start = new Date(today);
  start.setDate(today.getDate() - (totalDays - 1));
  // Align start to Sunday
  start.setDate(start.getDate() - start.getDay());

  const cols = [];
  const cur = new Date(start);
  while (cur <= today) {
    const week = [];
    for (let d = 0; d < 7; d++) {
      const iso = cur.toISOString().slice(0, 10);
      week.push({
        iso,
        month: MONTHS[cur.getMonth()],
        isFuture: cur > today,
        isToday: cur.getTime() === today.getTime(),
      });
      cur.setDate(cur.getDate() + 1);
    }
    cols.push(week);
  }
  return cols;
}

export default function StatsTab() {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/habits/stats')
      .then((data) => setStats(data.stats))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const gridCols = buildGridDates(26);

  return (
    <div className="bento-dashboard">
      <div className="bento-card">
        <div className="bento-section-title">
          <h3>
            <BarChart3 size={18} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            Habit Statistics & Activity
          </h3>
          <span className="muted">Last 6 months</span>
        </div>
      </div>

      {error && <p className="error-msg">{error}</p>}

      {loading ? (
        <p className="muted">Loading statistics...</p>
      ) : stats.length === 0 ? (
        <div className="empty-state">Add habits in My Habits to see your activity heatmaps!</div>
      ) : (
        stats.map((habit, idx) => {
          const color = PALETTES[idx % PALETTES.length];
          const dateSet = new Set(habit.dates);

          return (
            <div key={habit.id} className="bento-card">
              <div className="bento-card-head">
                <div>
                  <strong style={{ fontSize: '1.05rem' }}>{habit.title}</strong>
                  <p className="muted">Done on {habit.dates.length} days</p>
                </div>
                <span className="streak-chip">{habit.streak}d streak</span>
              </div>

              <div className="heatmap-scroll">
                <div className="heatmap-months">
                  <span className="heatmap-day-spacer" />
                  {gridCols.map((week, wIdx) => {
                    const showMonth =
                      wIdx === 0 || week[0].month !== gridCols[wIdx - 1][0].month;
                    return (
                      <span key={wIdx} className="heatmap-month-cell">
                        {showMonth ? week[0].month : ''}
                      </span>
                    );
                  })}
                </div>

                <div className="heatmap-body">
                  <div className="heatmap-day-labels">
                    <span></span>
                    <span>Mon</span>
                    <span></span>
                    <span>Wed</span>
                    <span></span>
                    <span>Fri</span>
                    <span></span>
                  </div>

                  <div className="heatmap-grid">
                    {gridCols.map((week, wIdx) => (
                      <div key={wIdx} className="heatmap-col">
                        {week.map((day) => {
                          const active = !day.isFuture && dateSet.has(day.iso);
                          return (
                            <div
                              key={day.iso}
                              title={`${day.iso}${active ? ' • Completed' : ''}`}
                              className={`heatmap-cell ${day.isToday ? 'today' : ''}`}
                              style={{
                                backgroundColor: day.isFuture
                                  ? 'transparent'
                                  : active
                                    ? color
                                    : 'rgba(148, 163, 184, 0.14)',
                              }}
                            />
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
