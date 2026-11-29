import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarPlus, MessageSquare, Repeat } from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Avatar,
  Badge,
  ErrorBanner,
  LoadingState,
  Modal,
  SuccessBanner,
} from '../components/UI';

export const ExchangeDetailsPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [bookOpen, setBookOpen] = useState(false);

  const [teacherId, setTeacherId] = useState('');
  const [skillTitle, setSkillTitle] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [mode, setMode] = useState('Online');
  const [exchangeType, setExchangeType] = useState('Mutual');
  const [meetingDetails, setMeetingDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadExchange = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/requests/${id}`);
      const payload = res.data.data;
      setData(payload);
      setTeacherId(payload.request.receiver._id);
      setSkillTitle(payload.request.requestedSkillTitle);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExchange();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleBookSession = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await api.post('/sessions', {
        exchangeRequestId: id,
        teacherId,
        skillTitle,
        scheduledDate: new Date(scheduledDate).toISOString(),
        durationMinutes: Number(durationMinutes),
        mode,
        exchangeType,
        meetingDetails,
      });
      setBookOpen(false);
      setSuccess('Learning session scheduled successfully!');
      loadExchange();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState label="Loading exchange details..." />;
  if (error && !data) return <ErrorBanner message={error} onRetry={loadExchange} />;

  const { request, conversationId, sessions } = data;
  const partner =
    request.sender._id === user._id ? request.receiver : request.sender;
  const canSchedule = ['Accepted', 'Completed'].includes(request.status);

  return (
    <div>
      <Link to="/requests/incoming" className="btn btn-ghost btn-sm" style={{ marginBottom: 14 }}>
        <ArrowLeft size={15} /> Back to Requests
      </Link>

      <ErrorBanner message={error} />
      <SuccessBanner message={success} />

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <Repeat size={18} color="#a78bfa" />
              <h1 style={{ fontSize: '1.4rem', fontWeight: 700 }}>
                {request.offeredSkillTitle} ↔ {request.requestedSkillTitle}
              </h1>
              <Badge variant={request.status === 'Accepted' || request.status === 'Completed' ? 'success' : 'warning'}>
                {request.status}
              </Badge>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Exchange with {partner.fullName} (@{partner.username})
            </p>
          </div>

          {canSchedule && (
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {conversationId && (
                <Link to={`/chat/${conversationId}`} className="btn btn-secondary">
                  <MessageSquare size={16} /> Open Real-Time Chat
                </Link>
              )}
              <button className="btn btn-primary" onClick={() => setBookOpen(true)}>
                <CalendarPlus size={16} /> Schedule Session
              </button>
            </div>
          )}
        </div>

        {request.message && (
          <div className="card-elevated" style={{ marginTop: 16 }}>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginBottom: 4 }}>
              Initial Proposal Message
            </div>
            <p style={{ fontSize: '0.9rem' }}>{request.message}</p>
          </div>
        )}

        <div className="grid-2" style={{ marginTop: 18 }}>
          {[request.sender, request.receiver].map((participant, i) => (
            <div key={participant._id} className="card-elevated" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Avatar src={participant.avatar?.url} name={participant.fullName} size={42} />
              <div>
                <div style={{ fontWeight: 600 }}>
                  {participant.fullName}{' '}
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    ({i === 0 ? 'Proposer' : 'Recipient'})
                  </span>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Teaches: {i === 0 ? request.offeredSkillTitle : request.requestedSkillTitle}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Exchange Sessions */}
      <div className="card">
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 14 }}>
          Scheduled Sessions ({sessions.length})
        </h2>
        {sessions.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            {canSchedule
              ? 'No sessions booked yet. Click "Schedule Session" above to pick a date and time.'
              : 'Sessions become available once this request is accepted.'}
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {sessions.map((s) => (
              <div
                key={s._id}
                className="card-elevated"
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{s.skillTitle}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    Teacher: {s.teacher.fullName} · Learner: {s.learner.fullName} ·{' '}
                    {new Date(s.scheduledDate).toLocaleString()} ({s.durationMinutes} min)
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <Badge variant={s.status === 'Completed' ? 'success' : s.status === 'Cancelled' ? 'danger' : 'violet'}>
                    {s.status}
                  </Badge>
                  <Link to="/sessions" className="btn btn-sm btn-secondary">
                    Manage in My Sessions
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Book Session Modal */}
      <Modal open={bookOpen} onClose={() => setBookOpen(false)} title="Schedule Learning Session">
        <form onSubmit={handleBookSession}>
          <div className="form-group">
            <label className="form-label">Who is Teaching This Session?</label>
            <select
              className="select"
              value={teacherId}
              onChange={(e) => {
                const nextTeacher = e.target.value;
                setTeacherId(nextTeacher);
                setSkillTitle(
                  nextTeacher === request.sender._id
                    ? request.offeredSkillTitle
                    : request.requestedSkillTitle
                );
              }}
            >
              <option value={request.receiver._id}>
                {request.receiver.fullName} (Teaches {request.requestedSkillTitle})
              </option>
              <option value={request.sender._id}>
                {request.sender.fullName} (Teaches {request.offeredSkillTitle})
              </option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Session Topic / Skill</label>
            <input
              className="input"
              required
              value={skillTitle}
              onChange={(e) => setSkillTitle(e.target.value)}
            />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Date & Time</label>
              <input
                type="datetime-local"
                className="input"
                required
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Duration</label>
              <select
                className="select"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
              >
                <option value={30}>30 minutes</option>
                <option value={45}>45 minutes</option>
                <option value={60}>60 minutes</option>
                <option value={90}>90 minutes</option>
                <option value={120}>120 minutes</option>
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Session Mode</label>
              <select className="select" value={mode} onChange={(e) => setMode(e.target.value)}>
                <option value="Online">Online</option>
                <option value="Offline">Offline</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Exchange Type</label>
              <select
                className="select"
                value={exchangeType}
                onChange={(e) => setExchangeType(e.target.value)}
              >
                <option value="Mutual">Mutual Skill Swap</option>
                <option value="Credit">Credit-Based (1 Credit)</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Meeting Link or Location Details</label>
            <input
              className="input"
              value={meetingDetails}
              onChange={(e) => setMeetingDetails(e.target.value)}
              placeholder="Auto-generated Jitsi room if left blank"
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setBookOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
