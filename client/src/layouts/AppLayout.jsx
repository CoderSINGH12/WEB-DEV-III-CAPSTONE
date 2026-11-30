import { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Compass,
  Sparkles,
  Inbox,
  Send,
  Calendar,
  Clock,
  MessageSquare,
  Bell,
  Star,
  Coins,
  Settings,
  ShieldCheck,
  Users,
  Flag,
  Layers,
  LogOut,
  Menu,
  User,
  Theater,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Avatar } from '../components/UI';
import DemoPersonaSwitcher from '../components/DemoPersonaSwitcher';

const IS_DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true';

const NavItem = ({ to, icon: Icon, label, badge, onClick }) => (
  <NavLink
    to={to}
    end={to === '/admin' || to === '/dashboard' || to === '/sessions'}
    onClick={onClick}
    className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
  >
    <Icon size={17} />
    <span style={{ flex: 1 }}>{label}</span>
    {badge > 0 && (
      <span
        className="badge badge-violet"
        style={{ padding: '1px 7px', fontSize: '0.7rem' }}
      >
        {badge}
      </span>
    )}
  </NavLink>
);

export const AppLayout = () => {
  const { user, isAdmin, logout } = useAuth();
  const { unreadNotifications } = useSocket();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showPersonaSwitcher, setShowPersonaSwitcher] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const closeMobile = () => setSidebarOpen(false);

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <Link to="/" className="sidebar-brand" onClick={closeMobile}>
          <div className="brand-mark">S</div>
          <div>
            <div className="brand-text">SkillSwap</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
              {isAdmin ? 'Admin Console' : 'Skill Marketplace'}
            </div>
          </div>
        </Link>

        {IS_DEMO_MODE && (
          <button
            onClick={() => setShowPersonaSwitcher(true)}
            style={{
              margin: '0 10px 4px',
              padding: '7px 12px',
              background: 'linear-gradient(135deg,rgba(124,58,237,0.22),rgba(59,130,246,0.14))',
              border: '1px solid rgba(124,58,237,0.4)',
              borderRadius: 8,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              color: 'var(--text-primary)',
              fontSize: '0.8rem',
              fontWeight: 600,
              width: 'calc(100% - 20px)',
              transition: 'var(--transition)',
            }}
            onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--accent-violet)'}
            onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(124,58,237,0.4)'}
            title="Open Demo Persona Switcher"
          >
            <Theater size={15} color="var(--accent-violet)" />
            <span style={{ flex: 1, textAlign: 'left' }}>Switch Demo User</span>
            <span style={{
              fontSize: '0.65rem', fontWeight: 700, padding: '1px 5px',
              background: 'var(--accent-violet)', color: '#fff', borderRadius: 4,
            }}>DEMO</span>
          </button>
        )}

        <nav className="sidebar-nav">
          {!isAdmin && (
            <div>
              <div className="nav-section-label">Workspace</div>
              <NavItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" onClick={closeMobile} />
              <NavItem to="/explore" icon={Compass} label="Explore Skills" onClick={closeMobile} />
              <NavItem to="/matches" icon={Sparkles} label="Find Matches" onClick={closeMobile} />
            </div>
          )}

          {!isAdmin && (
            <div>
              <div className="nav-section-label">Exchanges & Sessions</div>
              <NavItem to="/requests/incoming" icon={Inbox} label="Incoming Requests" onClick={closeMobile} />
              <NavItem to="/requests/outgoing" icon={Send} label="Outgoing Requests" onClick={closeMobile} />
              <NavItem to="/sessions" icon={Clock} label="My Sessions" onClick={closeMobile} />
              <NavItem to="/sessions/calendar" icon={Calendar} label="Session Calendar" onClick={closeMobile} />
              <NavItem to="/chat" icon={MessageSquare} label="Real-Time Chat" onClick={closeMobile} />
            </div>
          )}

          {!isAdmin && (
            <div>
              <div className="nav-section-label">Reputation & Account</div>
              <NavItem
                to="/notifications"
                icon={Bell}
                label="Notifications"
                badge={unreadNotifications}
                onClick={closeMobile}
              />
              <NavItem to="/reviews" icon={Star} label="Reviews" onClick={closeMobile} />
              <NavItem to="/credits" icon={Coins} label="Credit History" onClick={closeMobile} />
              <NavItem to="/profile" icon={User} label="My Profile" onClick={closeMobile} />
              <NavItem to="/settings" icon={Settings} label="Account Settings" onClick={closeMobile} />
            </div>
          )}

          {isAdmin && (
            <div>
              <div className="nav-section-label">Administration</div>
              <NavItem to="/admin" icon={ShieldCheck} label="Admin Dashboard" onClick={closeMobile} />
              <NavItem to="/admin/users" icon={Users} label="User Management" onClick={closeMobile} />
              <NavItem to="/admin/skills" icon={Layers} label="Skill Moderation" onClick={closeMobile} />
              <NavItem to="/admin/reports" icon={Flag} label="Reports & Reviews" onClick={closeMobile} />
              <NavItem to="/explore" icon={Compass} label="Browse Marketplace" onClick={closeMobile} />
              <NavItem to="/settings" icon={Settings} label="Account Settings" onClick={closeMobile} />
            </div>
          )}
        </nav>

        <div
          style={{
            padding: '14px 12px',
            borderTop: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <Avatar src={user?.avatar?.url} name={user?.fullName} size={36} online />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: '0.85rem',
                fontWeight: 600,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {user?.fullName}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              @{user?.username}
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="btn btn-ghost btn-sm"
            title="Log out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              className="btn btn-secondary btn-sm mobile-menu-btn"
              onClick={() => setSidebarOpen((s) => !s)}
            >
              <Menu size={18} />
            </button>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Learn Together. Exchange Skills. Grow Together.
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {IS_DEMO_MODE && (
              <button
                onClick={() => setShowPersonaSwitcher(true)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 5,
                  padding: '4px 10px', borderRadius: 6, cursor: 'pointer',
                  background: 'var(--accent-violet-soft)',
                  border: '1px solid rgba(124,58,237,0.4)',
                  color: 'var(--accent-violet)', fontSize: '0.75rem', fontWeight: 700,
                  transition: 'var(--transition)',
                }}
                title="Demo Persona Switcher"
              >
                <Theater size={13} />🎭 Demo Mode
              </button>
            )}
            {!isAdmin && (
              <Link to="/credits" className="badge badge-violet" style={{ padding: '5px 12px' }}>
                <Coins size={14} />
                <span>{user?.skillCredits ?? 0} Credits</span>
              </Link>
            )}
            <Link
              to="/notifications"
              className="btn btn-secondary btn-sm"
              style={{ position: 'relative' }}
            >
              <Bell size={16} />
              {unreadNotifications > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: -4,
                    right: -4,
                    background: 'var(--accent-violet)',
                    color: '#fff',
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    borderRadius: '999px',
                    padding: '1px 5px',
                  }}
                >
                  {unreadNotifications}
                </span>
              )}
            </Link>
            <Link to="/profile" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Avatar src={user?.avatar?.url} name={user?.fullName} size={32} online />
            </Link>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>

      {showPersonaSwitcher && (
        <DemoPersonaSwitcher onClose={() => setShowPersonaSwitcher(false)} />
      )}
    </div>
  );
};
