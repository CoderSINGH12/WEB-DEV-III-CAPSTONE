import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, Clock, ExternalLink, RefreshCw, XCircle } from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Avatar,
  Badge,
  EmptyState,
  ErrorBanner,
  LoadingState,
  Modal,
  PageHeader,
  SuccessBanner,
} from '../components/UI';

export const SessionsPage = () => {
  const { user, refreshUser } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [filter, setFilter] = useState('upcoming');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newDetails, setNewDetails] = useState('');

  const loadSessions = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/sessions', { params: { filter } });
      setSessions(res.data.data.sessions || []);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSessions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const handleConfirmComplete = async (sessionId) => {
    setError('');
    setSuccess('');
    try {
      const res = await api.put(`/sessions/${sessionId}/complete`);
      setSuccess(res.data.message);
      await refreshUser();
      loadSessions();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleCancel = async (sessionId) => {
    if (!window.confirm('Cancel this scheduled session?')) return;
    setError('');
    try {
      await api.put(`/sessions/${sessionId}/cancel`, { cancelReason: 'Cancelled from My Sessions' });
      setSuccess('Session cancelled.');
      loadSessions();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleReschedule = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/sessions/${rescheduleTarget._id}`, {
        scheduledDate: new Date(newDate).toISOString(),
        meetingDetails: newDetails,
      });
      setRescheduleTarget(null);
      setSuccess('Session rescheduled successfully.');
      loadSessions();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div>
      <PageHeader
        title="My Learning Sessions"
        subtitle="Manage bookings, join meetings, reschedule, and confirm completed sessions."
        actions={
          <Link to="/sessions/calendar" className="btn btn-secondary">
            <Calendar size={16} /> Calendar View
          </Link>
        }
      />

      <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
        {[
          { key: 'upcoming', label: 'Upcoming' },
          { key: 'past', label: 'Past & Completed' },
          { key: 'all', label: 'All Sessions' },
        ].map((tab) => (
          <button
            key={tab.key}
            className={`btn btn-sm ${filter === tab.key ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <ErrorBanner message={error} onRetry={loadSessions} />
      <SuccessBanner message={success} />

      {loading ? (
        <LoadingState label="Loading your sessions..." />
      ) : sessions.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="No sessions in this view"
          description="Accept an exchange request and open Exchange Details to schedule a session."
          action={
            <Link to="/requests/incoming" className="btn btn-primary btn-sm">
              Go to Exchanges
            </Link>
          }
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {sessions.map((s) => {
            const isTeacher = s.teacher._id === user._id;
            const partner = isTeacher ? s.learner : s.teacher;
            const myConfirmed = isTeacher
              ? s.completionConfirmations?.teacherConfirmed
              : s.completionConfirmations?.learnerConfirmed;
            const partnerConfirmed = isTeacher
              ? s.completionConfirmations?.learnerConfirmed
              : s.completionConfirmations?.teacherConfirmed;

            return (
              <div key={s._id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <Avatar src={partner?.avatar?.url} name={partner?.fullName} size={46} />
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 700, fontSize: '1.02rem' }}>{s.skillTitle}</span>
                        <Badge
                          variant={
                            s.status === 'Completed'
                              ? 'success'
                              : s.status === 'Cancelled'
                              ? 'danger'
                              : 'violet'
                          }
                        >
                          {s.status}
                        </Badge>
                        <Badge variant="blue">{isTeacher ? 'Teaching' : 'Learning'}</Badge>
                      </div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                        Partner: {partner?.fullName} · {new Date(s.scheduledDate).toLocaleString()} ·{' '}
                        {s.durationMinutes} min · {s.mode}
                      </div>
                      {s.meetingDetails && (
                        <div style={{ fontSize: '0.82rem', color: '#93c5fd', marginTop: 4 }}>
                          {s.meetingDetails.startsWith('http') ? (
                            <a
                              href={s.meetingDetails}
                              target="_blank"
                              rel="noreferrer"
                              style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                            >
                              Join Meeting Link <ExternalLink size={13} />
                            </a>
                          ) : (
                            <span>Location / Details: {s.meetingDetails}</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                    {['Scheduled', 'Rescheduled'].includes(s.status) && (
                      <>
                        {!myConfirmed ? (
                          <button
                            className="btn btn-success btn-sm"
                            onClick={() => handleConfirmComplete(s._id)}
                          >
                            <CheckCircle2 size={14} /> Confirm Completed
                          </button>
                        ) : (
                          <Badge variant="warning">
                            {partnerConfirmed ? 'Completed' : 'Waiting for partner confirmation'}
                          </Badge>
                        )}
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            setRescheduleTarget(s);
                            setNewDate(new Date(s.scheduledDate).toISOString().slice(0, 16));
                            setNewDetails(s.meetingDetails || '');
                          }}
                        >
                          <RefreshCw size={14} /> Reschedule
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleCancel(s._id)}
                        >
                          <XCircle size={14} /> Cancel
                        </button>
                      </>
                    )}
                    {s.status === 'Completed' && (
                      <Link to="/reviews" className="btn btn-secondary btn-sm">
                        Leave / View Review
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        title="Reschedule Session"
      >
        <form onSubmit={handleReschedule}>
          <div className="form-group">
            <label className="form-label">New Date & Time</label>
            <input
              type="datetime-local"
              className="input"
              required
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Meeting Details</label>
            <input
              className="input"
              value={newDetails}
              onChange={(e) => setNewDetails(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setRescheduleTarget(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Reschedule
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
