import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Inbox,
  Calendar,
  Coins,
  CheckCircle2,
  ArrowRight,
  Plus,
} from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Avatar,
  Badge,
  EmptyState,
  ErrorBanner,
  LoadingState,
  PageHeader,
  StatCard,
} from '../components/UI';
import { SkillFormModal } from '../components/Modals';

export const DashboardPage = () => {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [skillModalOpen, setSkillModalOpen] = useState(false);

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/users/dashboard');
      setDashboard(res.data.data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) return <LoadingState label="Loading your personalized dashboard..." />;

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${user?.fullName?.split(' ')[0] || 'Learner'}`}
        subtitle="Track your skill exchanges, upcoming sessions, and intelligent match suggestions."
        actions={
          <>
            <button className="btn btn-primary" onClick={() => setSkillModalOpen(true)}>
              <Plus size={16} /> List a Skill
            </button>
            <Link to="/matches" className="btn btn-secondary">
              <Sparkles size={16} /> Find Matches
            </Link>
          </>
        }
      />

      <ErrorBanner message={error} onRetry={loadDashboard} />

      {/* Profile Completion Card */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 10 }}>
          <div>
            <div style={{ fontWeight: 600 }}>
              Profile Completion: {dashboard?.profileCompletion ?? 0}%
            </div>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Complete your skills to teach & learn so our matching engine finds better mutual swaps.
            </div>
          </div>
          <Link to="/settings" className="btn btn-sm btn-secondary">
            Edit Profile & Skills
          </Link>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${dashboard?.profileCompletion ?? 0}%` }} />
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid-4" style={{ marginBottom: 22 }}>
        <StatCard
          label="Skill Credits"
          value={dashboard?.skillCredits ?? 0}
          hint="Earn +2 per completed taught session"
          icon={Coins}
          accent="violet"
        />
        <StatCard
          label="Pending Requests"
          value={(dashboard?.pendingIncomingCount || 0) + (dashboard?.pendingOutgoingCount || 0)}
          hint={`${dashboard?.pendingIncomingCount || 0} incoming · ${dashboard?.pendingOutgoingCount || 0} outgoing`}
          icon={Inbox}
          accent="blue"
        />
        <StatCard
          label="Upcoming Sessions"
          value={dashboard?.upcomingSessions?.length || 0}
          hint={`${dashboard?.acceptedExchangesCount || 0} active exchanges`}
          icon={Calendar}
          accent="violet"
        />
        <StatCard
          label="Completed Sessions"
          value={dashboard?.completedSessionsCount || 0}
          hint={`${dashboard?.skillsOfferedCount || 0} teach · ${dashboard?.skillsWantedCount || 0} learn`}
          icon={CheckCircle2}
          accent="success"
        />
      </div>

      {/* Skills Offered & Wanted */}
      <div className="grid-2" style={{ marginBottom: 22 }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Skills You Can Teach</h3>
            <Link to="/settings" style={{ fontSize: '0.82rem', color: '#a78bfa' }}>
              Manage
            </Link>
          </div>
          {user?.skillsToTeach?.length ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {user.skillsToTeach.map((s) => (
                <Badge key={s.name} variant="violet">
                  {s.name} · {s.level}
                </Badge>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
              No teaching skills added yet. Add them in Account Settings.
            </p>
          )}
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Skills You Want to Learn</h3>
            <Link to="/settings" style={{ fontSize: '0.82rem', color: '#a78bfa' }}>
              Manage
            </Link>
          </div>
          {user?.skillsToLearn?.length ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {user.skillsToLearn.map((s) => (
                <Badge key={s.name} variant="blue">
                  {s.name} · Goal: {s.level}
                </Badge>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
              No learning goals added yet. Add them in Account Settings.
            </p>
          )}
        </div>
      </div>

      {/* Suggested Matches & Upcoming Sessions */}
      <div className="grid-2" style={{ marginBottom: 22 }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Suggested Skill Matches</h3>
            <Link to="/matches" style={{ fontSize: '0.82rem', color: '#a78bfa', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              See all <ArrowRight size={13} />
            </Link>
          </div>

          {!dashboard?.suggestedMatches?.length ? (
            <EmptyState
              icon={Sparkles}
              title="No strong matches yet"
              description="Add skills to teach and learn in your profile to unlock intelligent mutual matches."
              action={
                <Link to="/settings" className="btn btn-sm btn-primary">
                  Update Skills
                </Link>
              }
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {dashboard.suggestedMatches.map((m) => (
                <Link
                  key={m.user._id}
                  to={`/profile/${m.user._id}`}
                  className="card-elevated card-hover"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Avatar src={m.user.avatar?.url} name={m.user.fullName} size={38} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{m.user.fullName}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        {m.isMutualExchange ? 'Mutual 2-way swap' : 'Compatible partner'}
                      </div>
                    </div>
                  </div>
                  <Badge variant={m.isMutualExchange ? 'success' : 'blue'}>
                    {m.matchScore}% Match
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Upcoming Sessions</h3>
            <Link to="/sessions" style={{ fontSize: '0.82rem', color: '#a78bfa', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              Manage <ArrowRight size={13} />
            </Link>
          </div>

          {!dashboard?.upcomingSessions?.length ? (
            <EmptyState
              icon={Calendar}
              title="No upcoming sessions"
              description="Accept an exchange request and schedule your next learning session."
              action={
                <Link to="/requests/incoming" className="btn btn-sm btn-secondary">
                  View Requests
                </Link>
              }
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {dashboard.upcomingSessions.map((s) => (
                <div key={s._id} className="card-elevated">
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{s.skillTitle}</div>
                    <Badge variant="violet">{s.mode}</Badge>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                    {new Date(s.scheduledDate).toLocaleString()} · {s.durationMinutes} min
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Notifications & Activity */}
      <div className="grid-2">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Recent Notifications</h3>
            <Link to="/notifications" style={{ fontSize: '0.82rem', color: '#a78bfa' }}>
              View all
            </Link>
          </div>
          {!dashboard?.recentNotifications?.length ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>No notifications yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {dashboard.recentNotifications.map((n) => (
                <Link key={n._id} to={n.link || '/notifications'} className="card-elevated">
                  <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{n.title}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{n.message}</div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Recent Exchange Activity</h3>
            <Link to="/requests/outgoing" style={{ fontSize: '0.82rem', color: '#a78bfa' }}>
              View requests
            </Link>
          </div>
          {!dashboard?.recentActivity?.length ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>No exchange activity yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {dashboard.recentActivity.map((req) => (
                <Link key={req._id} to={`/exchanges/${req._id}`} className="card-elevated">
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.86rem' }}>
                      {req.offeredSkillTitle} ↔ {req.requestedSkillTitle}
                    </span>
                    <Badge
                      variant={
                        req.status === 'Accepted' || req.status === 'Completed'
                          ? 'success'
                          : req.status === 'Pending'
                          ? 'warning'
                          : 'neutral'
                      }
                    >
                      {req.status}
                    </Badge>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                    {req.sender?.fullName} → {req.receiver?.fullName}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <SkillFormModal
        open={skillModalOpen}
        onClose={() => setSkillModalOpen(false)}
        onSaved={loadDashboard}
      />
    </div>
  );
};
