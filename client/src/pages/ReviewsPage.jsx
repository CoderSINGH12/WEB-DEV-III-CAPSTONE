import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Avatar,
  Badge,
  EmptyState,
  ErrorBanner,
  LoadingState,
  PageHeader,
  SuccessBanner,
} from '../components/UI';

export const ReviewsPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadReviews = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/reviews/my');
      const payload = res.data.data;
      setData(payload);
      if (payload.pendingReviewSessions?.length > 0 && !selectedSessionId) {
        setSelectedSessionId(payload.pendingReviewSessions[0]._id);
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      await api.post('/reviews', {
        sessionId: selectedSessionId,
        rating: Number(rating),
        comment,
      });
      setComment('');
      setSelectedSessionId('');
      setSuccess('Review submitted! Your partner rating has been updated.');
      loadReviews();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState label="Loading reviews and ratings..." />;

  const pending = data?.pendingReviewSessions || [];
  const received = data?.received || [];
  const given = data?.given || [];

  return (
    <div>
      <PageHeader
        title="Ratings & Reviews"
        subtitle={`Average rating: ${data?.averageRating ? data.averageRating.toFixed(1) : 'New'} (${data?.ratingCount || 0} reviews)`}
      />

      <ErrorBanner message={error} onRetry={loadReviews} />
      <SuccessBanner message={success} />

      {/* Submit Review Form for Completed Sessions */}
      {pending.length > 0 && (
        <div className="card" style={{ marginBottom: 22 }}>
          <h2 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: 12 }}>
            Write a Review for Completed Sessions
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Completed Session</label>
                <select
                  className="select"
                  required
                  value={selectedSessionId}
                  onChange={(e) => setSelectedSessionId(e.target.value)}
                >
                  {pending.map((s) => {
                    const partner = s.teacher._id === user._id ? s.learner : s.teacher;
                    return (
                      <option key={s._id} value={s._id}>
                        {s.skillTitle} with {partner.fullName}
                      </option>
                    );
                  })}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Rating (1–5)</label>
                <select className="select" value={rating} onChange={(e) => setRating(e.target.value)}>
                  <option value={5}>5 — Outstanding</option>
                  <option value={4}>4 — Very Good</option>
                  <option value={3}>3 — Good</option>
                  <option value={2}>2 — Fair</option>
                  <option value={1}>1 — Needs Improvement</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Your Review</label>
              <textarea
                className="textarea"
                required
                minLength={5}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share constructive feedback about your exchange session..."
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>
      )}

      <div className="grid-2">
        <div className="card">
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 14 }}>
            Reviews Received ({received.length})
          </h2>
          {received.length === 0 ? (
            <EmptyState icon={Star} title="No reviews received yet" description="Complete sessions with partners to earn verified reviews." />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {received.map((r) => (
                <div key={r._id} className="card-elevated">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Avatar src={r.reviewer?.avatar?.url} name={r.reviewer?.fullName} size={30} />
                      <span style={{ fontWeight: 600 }}>{r.reviewer?.fullName}</span>
                    </div>
                    <Badge variant="warning">★ {r.rating}/5</Badge>
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 14 }}>
            Reviews Given ({given.length})
          </h2>
          {given.length === 0 ? (
            <EmptyState icon={Star} title="No reviews given yet" description="Once you complete a session, you can rate your partner once." />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {given.map((r) => (
                <div key={r._id} className="card-elevated">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontWeight: 600 }}>To: {r.reviewee?.fullName}</span>
                    <Badge variant="blue">★ {r.rating}/5</Badge>
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
