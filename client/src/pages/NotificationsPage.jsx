import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { useSocket } from '../context/SocketContext';
import { Badge, EmptyState, ErrorBanner, LoadingState, PageHeader } from '../components/UI';

export const NotificationsPage = () => {
  const { setUnreadNotifications, latestNotification } = useSocket();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadNotifications = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.data.notifications || []);
      setUnreadNotifications(res.data.data.unreadCount || 0);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [latestNotification]);

  const markOneRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
      setUnreadNotifications((c) => Math.max(0, c - 1));
    } catch {
      // ignore
    }
  };

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadNotifications(0);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  if (loading) return <LoadingState label="Loading notifications..." />;

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle="Stay updated on exchange requests, scheduled sessions, messages, and credit rewards."
        actions={
          <button className="btn btn-secondary btn-sm" onClick={markAllRead}>
            <CheckCheck size={15} /> Mark All Read
          </button>
        }
      />

      <ErrorBanner message={error} onRetry={loadNotifications} />

      {notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="All caught up"
          description="New activity from your exchanges, sessions, and messages will appear here."
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {notifications.map((n) => (
            <div
              key={n._id}
              className="card"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                borderColor: n.isRead ? 'var(--border-subtle)' : 'rgba(124, 58, 237, 0.45)',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontWeight: 600 }}>{n.title}</span>
                  {!n.isRead && <Badge variant="violet">Unread</Badge>}
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                  {n.message}
                </p>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  {new Date(n.createdAt).toLocaleString()}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                {n.link && (
                  <Link
                    to={n.link}
                    className="btn btn-sm btn-secondary"
                    onClick={() => !n.isRead && markOneRead(n._id)}
                  >
                    Open
                  </Link>
                )}
                {!n.isRead && (
                  <button className="btn btn-sm btn-ghost" onClick={() => markOneRead(n._id)}>
                    Mark read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
