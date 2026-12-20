import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import {
  Apple,
  BarChart3,
  BedDouble,
  Bell,
  Dumbbell,
  Heart,
  Home,
  LayoutGrid,
  LogOut,
  Settings,
  Target,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { apiRequest } from './api';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './components/AuthPage';
import LandingPage from './components/LandingPage';
import AboutPage from './components/AboutPage';
import ContactPage from './components/ContactPage';
import DashboardTab from './components/DashboardTab';
import HabitsTab from './components/HabitsTab';
import CommunityTab from './components/CommunityTab';
import DietTab from './components/DietTab';
import WorkoutTab from './components/WorkoutTab';
import StudyTab from './components/StudyTab';
import StatsTab from './components/StatsTab';
import SleepTab from './components/SleepTab';
import SavingsTab from './components/SavingsTab';

function LoggedInApp() {
  const { user, logout, updateUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const activeTab = location.pathname.replace('/', '') || 'dashboard';
  const setActiveTab = (tab) => navigate(`/${tab}`);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [editUsername, setEditUsername] = useState('');
  const [editBio, setEditBio] = useState('');
  const [profileError, setProfileError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  function openEditProfile() {
    setEditUsername(user.username || '');
    setEditBio(user.bio || '');
    setProfileError('');
    setShowEditProfile(true);
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    setProfileError('');
    setSavingProfile(true);
    try {
      const data = await apiRequest('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({ username: editUsername, bio: editBio }),
      });
      updateUser(data.user);
      setShowEditProfile(false);
    } catch (err) {
      setProfileError(err.message);
    } finally {
      setSavingProfile(false);
    }
  }

  async function loadNotifications() {
    try {
      const data = await apiRequest('/social/notifications');
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch {
      // ignore background notification errors
    }
  }

  useEffect(() => {
    if (user) {
      loadNotifications();
    }
  }, [user]);

  async function handleToggleNotifs() {
    const next = !showNotifs;
    setShowNotifs(next);
    if (next && unreadCount > 0) {
      await apiRequest('/social/notifications/read', { method: 'PATCH' }).catch(() => {});
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    }
  }

  const xp = user.xp || 0;
  const level = Math.floor(xp / 100) + 1;
  const xpInLevel = xp % 100;

  return (
    <div className="sidebar-layout">
      <aside className="sidebar sidebar-hm">
        <div className="sidebar-top">
          <div className="brand-inline sidebar-hm-brand">
            <img src="/habmate-logo.jpg" alt="HabMate logo" className="brand-icon" />
            <div className="brand-logo" style={{ WebkitTextFillColor: '#0b221a', color: '#0b221a' }}>
              HabMate
            </div>
          </div>

          <div className="sidebar-hm-divider" />

          <nav className="sidebar-hm-nav">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: Home },
              { id: 'habits', label: 'Rituals', icon: LayoutGrid },
              { id: 'diet', label: 'Nourish', icon: Apple },
              { id: 'workout', label: 'Move', icon: Dumbbell },
              { id: 'study', label: 'Focus', icon: Target },
              { id: 'sleep', label: 'Rest', icon: BedDouble },
              { id: 'savings', label: 'Stash', icon: Wallet },
              { id: 'community', label: 'Circle', icon: Users },
              { id: 'stats', label: 'Insights', icon: BarChart3 },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`sidebar-hm-item ${isActive ? 'active' : ''}`}
                  onClick={() => setActiveTab(item.id)}
                >
                  <Icon size={18} strokeWidth={1.9} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-hm-bottom">
          <div className="sidebar-hm-divider" />
          <button type="button" className="sidebar-hm-item" onClick={openEditProfile}>
            <Settings size={18} strokeWidth={1.9} />
            <span>Settings</span>
          </button>
          <button type="button" className="sidebar-hm-item" onClick={logout}>
            <LogOut size={18} strokeWidth={1.9} />
            <span>Log Out</span>
          </button>
          <div className="sidebar-hm-divider" />
          <div className="sidebar-hm-tagline">
            <div>
              <span>Small Steps.</span>
              <span>Big Changes.</span>
            </div>
            <Heart size={18} strokeWidth={1.8} />
          </div>
        </div>
      </aside>

      <main className="sidebar-main" style={{ maxWidth: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', gap: '1rem', flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="Search habits, goals..."
            style={{
              maxWidth: 360,
              width: '100%',
              borderRadius: 999,
              background: 'rgba(255, 255, 255, 0.7)',
              border: '1px solid rgba(255, 255, 255, 0.85)',
              padding: '0.55rem 1.1rem',
            }}
          />
          <div className="header-right">
            <div className="notif-wrapper">
              <button
                type="button"
                className="btn-secondary notif-btn"
                onClick={handleToggleNotifs}
                aria-label="Notifications"
              >
                <Bell size={16} />
                {unreadCount > 0 && <span className="notif-dot">{unreadCount}</span>}
              </button>
              {showNotifs && (
                <div className="notif-dropdown">
                  <div className="notif-header">Notifications</div>
                  {notifications.length === 0 ? (
                    <p className="muted">No notifications yet.</p>
                  ) : (
                    <ul className="notif-list">
                      {notifications.map((n) => (
                        <li key={n.id} className={n.is_read ? '' : 'unread'}>
                          {n.message}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
            <button
              type="button"
              className="btn-secondary"
              onClick={openEditProfile}
              title={`@${user.username}`}
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                padding: 0,
                fontWeight: 800,
                background: 'rgba(255, 255, 255, 0.75)',
              }}
            >
              {(user.username?.[0] || 'U').toUpperCase()}
            </button>
          </div>
        </div>
        {activeTab === 'dashboard' ? (
          <DashboardTab onNavigate={setActiveTab} />
        ) : activeTab === 'habits' ? (
          <HabitsTab />
        ) : activeTab === 'community' ? (
          <CommunityTab />
        ) : activeTab === 'diet' ? (
          <DietTab />
        ) : activeTab === 'workout' ? (
          <WorkoutTab />
        ) : activeTab === 'study' ? (
          <StudyTab />
        ) : activeTab === 'stats' ? (
          <StatsTab />
        ) : activeTab === 'sleep' ? (
          <SleepTab />
        ) : (
          <SavingsTab />
        )}
      </main>

      {showEditProfile && (
        <div className="modal-backdrop" onClick={() => setShowEditProfile(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Edit Profile</h3>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setShowEditProfile(false)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveProfile} className="auth-form">
              <label>
                Username
                <input
                  type="text"
                  value={editUsername}
                  onChange={(e) => setEditUsername(e.target.value)}
                  required
                />
              </label>
              <label>
                Bio
                <input
                  type="text"
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  placeholder="Tell your friends what habits you're building..."
                />
              </label>
              {profileError && <p className="error-msg">{profileError}</p>}
              <button type="submit" className="btn-primary" disabled={savingProfile}>
                {savingProfile ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="center-screen">Loading HabMate...</div>;
  }

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <LandingPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <AuthPage initialMode="login" />} />
      <Route path="/signup" element={user ? <Navigate to="/dashboard" replace /> : <AuthPage initialMode="signup" />} />
      <Route path="/dashboard" element={user ? <LoggedInApp /> : <Navigate to="/" replace />} />
      <Route path="/habits" element={user ? <LoggedInApp /> : <Navigate to="/" replace />} />
      <Route path="/community" element={user ? <LoggedInApp /> : <Navigate to="/" replace />} />
      <Route path="/diet" element={user ? <LoggedInApp /> : <Navigate to="/" replace />} />
      <Route path="/workout" element={user ? <LoggedInApp /> : <Navigate to="/" replace />} />
      <Route path="/study" element={user ? <LoggedInApp /> : <Navigate to="/" replace />} />
      <Route path="/stats" element={user ? <LoggedInApp /> : <Navigate to="/" replace />} />
      <Route path="/sleep" element={user ? <LoggedInApp /> : <Navigate to="/" replace />} />
      <Route path="/savings" element={user ? <LoggedInApp /> : <Navigate to="/" replace />} />
      <Route path="*" element={<Navigate to={user ? '/dashboard' : '/'} replace />} />
    </Routes>
  );
}

export default function App() {
  const [cursor, setCursor] = useState({ x: -500, y: -500 });

  return (
    <BrowserRouter>
      <AuthProvider>
        <div
          onMouseMove={(e) => setCursor({ x: e.clientX, y: e.clientY })}
          style={{ minHeight: '100vh', position: 'relative' }}
        >
          <div
            className="cursor-light"
            style={{
              background: `radial-gradient(360px circle at ${cursor.x}px ${cursor.y}px, rgba(92, 196, 62, 0.16), transparent 70%)`,
            }}
          />
          <AppRoutes />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
