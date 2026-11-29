import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { Badge, ErrorBanner, LoadingState, PageHeader } from '../components/UI';

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const SessionCalendarPage = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  useEffect(() => {
    api
      .get('/sessions', { params: { filter: 'all' } })
      .then((res) => setSessions(res.data.data.sessions || []))
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDayOffset = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < firstDayOffset; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);

  const sessionsForDay = (day) => {
    if (!day) return [];
    return sessions.filter((s) => {
      const dt = new Date(s.scheduledDate);
      return dt.getFullYear() === year && dt.getMonth() === month && dt.getDate() === day;
    });
  };

  if (loading) return <LoadingState label="Loading session calendar..." />;

  return (
    <div>
      <PageHeader
        title="Session Calendar"
        subtitle="Monthly schedule of your teaching and learning sessions."
        actions={
          <Link to="/sessions" className="btn btn-secondary">
            List View
          </Link>
        }
      />

      <ErrorBanner message={error} />

      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 18,
          }}
        >
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setCursor(new Date(year, month - 1, 1))}
          >
            <ChevronLeft size={16} /> Prev
          </button>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <CalendarIcon size={18} color="#a78bfa" />
            {cursor.toLocaleString('default', { month: 'long', year: 'numeric' })}
          </h2>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setCursor(new Date(year, month + 1, 1))}
          >
            Next <ChevronRight size={16} />
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
            gap: 8,
          }}
        >
          {DAYS_OF_WEEK.map((d) => (
            <div
              key={d}
              style={{
                textAlign: 'center',
                fontSize: '0.75rem',
                fontWeight: 700,
                color: 'var(--text-muted)',
                paddingBottom: 6,
              }}
            >
              {d}
            </div>
          ))}

          {cells.map((day, idx) => {
            const daySessions = sessionsForDay(day);
            return (
              <div
                key={idx}
                style={{
                  minHeight: 96,
                  padding: 8,
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-subtle)',
                  background: day ? 'var(--bg-elevated)' : 'transparent',
                  opacity: day ? 1 : 0.3,
                }}
              >
                {day && (
                  <>
                    <div style={{ fontSize: '0.78rem', fontWeight: 600, marginBottom: 6 }}>
                      {day}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {daySessions.map((s) => (
                        <Link
                          key={s._id}
                          to="/sessions"
                          style={{
                            fontSize: '0.72rem',
                            padding: '3px 6px',
                            borderRadius: 6,
                            background:
                              s.status === 'Completed'
                                ? 'var(--success-soft)'
                                : s.status === 'Cancelled'
                                ? 'var(--danger-soft)'
                                : 'var(--accent-violet-soft)',
                            color: 'var(--text-primary)',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                          title={`${s.skillTitle} (${s.status})`}
                        >
                          {new Date(s.scheduledDate).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}{' '}
                          {s.skillTitle}
                        </Link>
                      ))}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
          <Badge variant="violet">Scheduled / Rescheduled</Badge>
          <Badge variant="success">Completed</Badge>
          <Badge variant="danger">Cancelled</Badge>
        </div>
      </div>
    </div>
  );
};
