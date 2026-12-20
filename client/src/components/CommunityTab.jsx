import { useEffect, useState } from 'react';
import { BellRing, CheckCircle2, Circle, Flame, Search, Trophy, UserCheck, UserMinus, UserPlus, X } from 'lucide-react';
import { apiRequest } from '../api';

export default function CommunityTab() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [feed, setFeed] = useState([]);
  const [loadingFeed, setLoadingFeed] = useState(true);
  const [error, setError] = useState('');
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);
  const [nudgedIds, setNudgedIds] = useState({});

  async function loadFeed() {
    try {
      const data = await apiRequest('/social/feed');
      setFeed(data.feed);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingFeed(false);
    }
  }

  useEffect(() => {
    loadFeed();
    apiRequest('/social/leaderboard')
      .then((data) => setLeaderboard(data.leaderboard))
      .catch(() => {});
  }, []);

  async function handleNudge(userId) {
    try {
      await apiRequest(`/social/nudge/${userId}`, { method: 'POST' });
      setNudgedIds((prev) => ({ ...prev, [userId]: true }));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSearch(e) {
    e.preventDefault();
    if (!query.trim()) {
      setResults([]);
      return;
    }
    try {
      const data = await apiRequest(`/social/search?q=${encodeURIComponent(query.trim())}`);
      setResults(data.users);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleFollowToggle(userId) {
    try {
      const data = await apiRequest(`/social/follow/${userId}`, { method: 'POST' });
      setResults((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, is_following: data.following } : u))
      );
      await loadFeed();
    } catch (err) {
      setError(err.message);
    }
  }

  async function openProfile(userId) {
    setLoadingProfile(true);
    try {
      const data = await apiRequest(`/social/profile/${userId}`);
      setSelectedProfile(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingProfile(false);
    }
  }

  return (
    <div className="tab-content">
      <form onSubmit={handleSearch} className="search-form">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search users by username..."
        />
        <button type="submit" className="btn-primary">
          <Search size={18} /> Search
        </button>
      </form>

      {error && <p className="error-msg">{error}</p>}

      {results.length > 0 && (
        <div className="section-block">
          <h3>Search Results</h3>
          <ul className="user-list">
            {results.map((u) => (
              <li key={u.id} className="user-item">
                <div>
                  <strong>@{u.username}</strong>
                  {u.bio && <p className="muted">{u.bio}</p>}
                </div>
                <button
                  type="button"
                  className={u.is_following ? 'btn-secondary' : 'btn-primary'}
                  onClick={() => handleFollowToggle(u.id)}
                >
                  {u.is_following ? (
                    <>
                      <UserCheck size={16} /> Following
                    </>
                  ) : (
                    <>
                      <UserPlus size={16} /> Follow
                    </>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="section-block">
        <h3>Community Feed</h3>
        {loadingFeed ? (
          <p className="muted">Loading feed...</p>
        ) : feed.length === 0 ? (
          <div className="empty-state">
            Follow other users above to see their daily habit progress here!
          </div>
        ) : (
          <div className="feed-grid">
            {feed.map((member) => {
              const pct =
                member.total_habits > 0
                  ? Math.round((member.completed_today / member.total_habits) * 100)
                  : 0;
              async function openProfile(userId) {
    setLoadingProfile(true);
    try {
      const data = await apiRequest(`/social/profile/${userId}`);
      setSelectedProfile(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingProfile(false);
    }
  }

  return (
                <div key={member.id} className="feed-card">
                  <div className="feed-card-top">
                    <button
                      type="button"
                      className="profile-link-btn"
                      onClick={() => openProfile(member.id)}
                    >
                      @{member.username}
                    </button>
                    <span className="habit-streak">
                      <Flame size={15} /> {member.top_streak}d best
                    </span>
                  </div>
                  <p className="muted">
                    {member.completed_today} / {member.total_habits} habits completed today
                  </p>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <div style={{ display: 'flex', gap: '0.45rem' }}>
                    <button
                      type="button"
                      className="btn-secondary"
                      style={{ flex: 1 }}
                      onClick={() => handleNudge(member.id)}
                      disabled={nudgedIds[member.id]}
                    >
                      <BellRing size={14} /> {nudgedIds[member.id] ? 'Nudged!' : 'Nudge 👋'}
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => handleFollowToggle(member.id)}
                    >
                      <UserMinus size={15} /> Unfollow
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="section-block">
        <h3>
          <Trophy size={17} style={{ verticalAlign: 'middle', marginRight: 6, color: 'var(--amber)' }} />
          Top Players Leaderboard
        </h3>
        {leaderboard.length === 0 ? (
          <p className="muted">No players yet.</p>
        ) : (
          <ul className="user-list">
            {leaderboard.map((p, idx) => (
              <li key={p.id} className="user-item">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <span className="rank-chip">#{idx + 1}</span>
                  <strong>@{p.username}</strong>
                </div>
                <span className="xp-reward">
                  Lv. {Math.floor((p.xp || 0) / 100) + 1} • {p.xp || 0} XP
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {(selectedProfile || loadingProfile) && (
        <div className="modal-backdrop" onClick={() => setSelectedProfile(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            {loadingProfile && !selectedProfile ? (
              <p className="muted">Loading profile...</p>
            ) : (
              <>
                <div className="modal-header">
                  <div>
                    <h3>@{selectedProfile.user.username}</h3>
                    <span className="rank-chip">
                      Lv. {Math.floor((selectedProfile.user.xp || 0) / 100) + 1} • {selectedProfile.user.xp || 0} XP
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn-icon"
                    onClick={() => setSelectedProfile(null)}
                    aria-label="Close profile"
                  >
                    <X size={20} />
                  </button>
                </div>

                {selectedProfile.user.bio && (
                  <p className="muted">{selectedProfile.user.bio}</p>
                )}

                <div className="modal-section">
                  <h4>Habits ({selectedProfile.habits.length})</h4>
                  {selectedProfile.habits.length === 0 ? (
                    <p className="muted">No habits added yet.</p>
                  ) : (
                    <ul className="habit-list">
                      {selectedProfile.habits.map((h) => (
                        <li key={h.id} className={`habit-item ${h.completed_today ? 'done' : ''}`}>
                          <span className="habit-toggle">
                            {h.completed_today ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                          </span>
                          <div className="habit-info">
                            <span className="habit-title">{h.title}</span>
                            <span className="habit-meta">{h.category}</span>
                          </div>
                          <span className="habit-streak">
                            <Flame size={14} /> {h.streak}d
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
