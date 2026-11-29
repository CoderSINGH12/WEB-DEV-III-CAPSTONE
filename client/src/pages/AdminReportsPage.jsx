import { useEffect, useState } from 'react';
import api, { extractErrorMessage } from '../services/api';
import {
  Badge,
  EmptyState,
  ErrorBanner,
  LoadingState,
  PageHeader,
  SuccessBanner,
} from '../components/UI';
import { Flag } from 'lucide-react';

export const AdminReportsPage = () => {
  const [reports, setReports] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [exchanges, setExchanges] = useState([]);
  const [tab, setTab] = useState('reports');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadModeration = async () => {
    setLoading(true);
    setError('');
    try {
      const [repRes, revRes, exRes] = await Promise.all([
        api.get('/admin/reports'),
        api.get('/admin/reviews'),
        api.get('/admin/exchanges'),
      ]);
      setReports(repRes.data.data.reports || []);
      setReviews(revRes.data.data.reviews || []);
      setExchanges(exRes.data.data.exchanges || []);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadModeration();
  }, []);

  const handleReportUpdate = async (id, status, action = 'none') => {
    setError('');
    setSuccess('');
    try {
      await api.put(`/admin/reports/${id}`, {
        status,
        action,
        adminNotes: `Updated to ${status} (${action})`,
      });
      setSuccess(`Report marked as ${status}.`);
      loadModeration();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleToggleReview = async (rev) => {
    try {
      await api.put(`/admin/reviews/${rev._id}`, {
        isHidden: !rev.isHidden,
        moderationNote: !rev.isHidden ? 'Hidden by moderator' : '',
      });
      setSuccess('Review visibility updated.');
      loadModeration();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  if (loading) return <LoadingState label="Loading moderation queues..." />;

  return (
    <div>
      <PageHeader
        title="Reports, Reviews & Exchange Monitoring"
        subtitle="Review user reports, moderate inappropriate reviews, and monitor exchange requests."
      />

      <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
        <button
          className={`btn btn-sm ${tab === 'reports' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setTab('reports')}
        >
          Reports ({reports.length})
        </button>
        <button
          className={`btn btn-sm ${tab === 'reviews' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setTab('reviews')}
        >
          Reviews Moderation ({reviews.length})
        </button>
        <button
          className={`btn btn-sm ${tab === 'exchanges' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setTab('exchanges')}
        >
          Exchange Monitoring ({exchanges.length})
        </button>
      </div>

      <ErrorBanner message={error} onRetry={loadModeration} />
      <SuccessBanner message={success} />

      {tab === 'reports' &&
        (reports.length === 0 ? (
          <EmptyState icon={Flag} title="No reports submitted" description="Moderation queue is clear." />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {reports.map((r) => (
              <div key={r._id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Badge variant="violet">{r.targetType}</Badge>
                      <Badge
                        variant={
                          r.status === 'Resolved'
                            ? 'success'
                            : r.status === 'Dismissed'
                            ? 'neutral'
                            : 'warning'
                        }
                      >
                        {r.status}
                      </Badge>
                      <span style={{ fontWeight: 600 }}>{r.reason}</span>
                    </div>
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: 6 }}>
                      {r.description}
                    </p>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 4 }}>
                      Reported by {r.reporter?.fullName} (@{r.reporter?.username})
                    </div>
                  </div>

                  {['Open', 'Under Review'].includes(r.status) && (
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button
                        className="btn btn-sm btn-success"
                        onClick={() => handleReportUpdate(r._id, 'Resolved', 'none')}
                      >
                        Resolve
                      </button>
                      {r.targetType === 'Skill' && (
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleReportUpdate(r._id, 'Resolved', 'deactivate_skill')}
                        >
                          Hide Skill & Resolve
                        </button>
                      )}
                      {r.targetType === 'User' && (
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleReportUpdate(r._id, 'Resolved', 'suspend_user')}
                        >
                          Suspend User
                        </button>
                      )}
                      <button
                        className="btn btn-sm btn-secondary"
                        onClick={() => handleReportUpdate(r._id, 'Dismissed', 'none')}
                      >
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ))}

      {tab === 'reviews' && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Reviewer</th>
                <th>Reviewee</th>
                <th>Rating</th>
                <th>Comment</th>
                <th>Visibility</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((rev) => (
                <tr key={rev._id}>
                  <td>@{rev.reviewer?.username}</td>
                  <td>@{rev.reviewee?.username}</td>
                  <td>★ {rev.rating}/5</td>
                  <td style={{ maxWidth: 320 }}>{rev.comment}</td>
                  <td>
                    <Badge variant={rev.isHidden ? 'danger' : 'success'}>
                      {rev.isHidden ? 'Hidden' : 'Visible'}
                    </Badge>
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={() => handleToggleReview(rev)}
                    >
                      {rev.isHidden ? 'Restore' : 'Hide Review'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'exchanges' && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Sender</th>
                <th>Receiver</th>
                <th>Offered ↔ Requested</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {exchanges.map((ex) => (
                <tr key={ex._id}>
                  <td>@{ex.sender?.username}</td>
                  <td>@{ex.receiver?.username}</td>
                  <td>
                    {ex.offeredSkillTitle} ↔ {ex.requestedSkillTitle}
                  </td>
                  <td>
                    <Badge variant={ex.status === 'Completed' || ex.status === 'Accepted' ? 'success' : 'warning'}>
                      {ex.status}
                    </Badge>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>
                    {new Date(ex.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
