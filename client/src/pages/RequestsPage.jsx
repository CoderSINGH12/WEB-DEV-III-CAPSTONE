import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, X, Inbox, Send, ArrowRight, Ban } from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import {
  Avatar,
  Badge,
  EmptyState,
  ErrorBanner,
  LoadingState,
  PageHeader,
  SuccessBanner,
} from '../components/UI';

const statusVariant = (status) => {
  if (status === 'Accepted' || status === 'Completed') return 'success';
  if (status === 'Pending') return 'warning';
  if (status === 'Rejected') return 'danger';
  return 'neutral';
};

export const RequestsPage = ({ direction = 'incoming' }) => {
  const [requests, setRequests] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busyId, setBusyId] = useState('');

  const isIncoming = direction === 'incoming';

  const loadRequests = async () => {
    setLoading(true);
    setError('');
    try {
      const endpoint = isIncoming ? '/requests/incoming' : '/requests/outgoing';
      const res = await api.get(endpoint, {
        params: statusFilter ? { status: statusFilter } : {},
      });
      setRequests(res.data.data.requests || []);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [direction, statusFilter]);

  const handleAction = async (id, action) => {
    setBusyId(id);
    setError('');
    setSuccess('');
    try {
      await api.put(`/requests/${id}/${action}`);
      setSuccess(`Exchange request ${action}ed successfully.`);
      loadRequests();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setBusyId('');
    }
  };

  return (
    <div>
      <PageHeader
        title={isIncoming ? 'Incoming Exchange Requests' : 'Outgoing Exchange Requests'}
        subtitle={
          isIncoming
            ? 'Review skill exchange proposals from peers and start collaborating.'
            : 'Track requests you sent to potential skill exchange partners.'
        }
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <Link
              to="/requests/incoming"
              className={`btn btn-sm ${isIncoming ? 'btn-primary' : 'btn-secondary'}`}
            >
              Incoming
            </Link>
            <Link
              to="/requests/outgoing"
              className={`btn btn-sm ${!isIncoming ? 'btn-primary' : 'btn-secondary'}`}
            >
              Outgoing
            </Link>
          </div>
        }
      />

      <div style={{ display: 'flex', gap: 8, marginBottom: 18, flexWrap: 'wrap' }}>
        {['', 'Pending', 'Accepted', 'Completed', 'Rejected', 'Cancelled'].map((st) => (
          <button
            key={st || 'all'}
            className={`btn btn-sm ${statusFilter === st ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setStatusFilter(st)}
          >
            {st || 'All'}
          </button>
        ))}
      </div>

      <ErrorBanner message={error} onRetry={loadRequests} />
      <SuccessBanner message={success} />

      {loading ? (
        <LoadingState label="Loading exchange requests..." />
      ) : requests.length === 0 ? (
        <EmptyState
          icon={isIncoming ? Inbox : Send}
          title={`No ${isIncoming ? 'incoming' : 'outgoing'} requests`}
          description={
            isIncoming
              ? 'When learners propose a swap with you, their requests will appear here.'
              : 'Browse the marketplace or Find Matches to send your first skill exchange proposal.'
          }
          action={
            <Link to="/matches" className="btn btn-primary btn-sm">
              Find Matches
            </Link>
          }
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {requests.map((req) => {
            const partner = isIncoming ? req.sender : req.receiver;
            return (
              <div key={req._id} className="card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    flexWrap: 'wrap',
                    gap: 14,
                  }}
                >
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <Avatar src={partner?.avatar?.url} name={partner?.fullName} size={46} />
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <Link to={`/profile/${partner?._id}`} style={{ fontWeight: 700 }}>
                          {partner?.fullName}
                        </Link>
                        <Badge variant={statusVariant(req.status)}>{req.status}</Badge>
                      </div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                        {isIncoming ? (
                          <>
                            Offers <strong style={{ color: '#c4b5fd' }}>{req.offeredSkillTitle}</strong> for your{' '}
                            <strong style={{ color: '#93c5fd' }}>{req.requestedSkillTitle}</strong>
                          </>
                        ) : (
                          <>
                            You offered <strong style={{ color: '#c4b5fd' }}>{req.offeredSkillTitle}</strong> to learn{' '}
                            <strong style={{ color: '#93c5fd' }}>{req.requestedSkillTitle}</strong>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {isIncoming && req.status === 'Pending' && (
                      <>
                        <button
                          className="btn btn-success btn-sm"
                          disabled={busyId === req._id}
                          onClick={() => handleAction(req._id, 'accept')}
                        >
                          <Check size={14} /> Accept
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          disabled={busyId === req._id}
                          onClick={() => handleAction(req._id, 'reject')}
                        >
                          <X size={14} /> Reject
                        </button>
                      </>
                    )}
                    {!isIncoming && req.status === 'Pending' && (
                      <button
                        className="btn btn-danger btn-sm"
                        disabled={busyId === req._id}
                        onClick={() => handleAction(req._id, 'cancel')}
                      >
                        <Ban size={14} /> Cancel Request
                      </button>
                    )}
                    <Link to={`/exchanges/${req._id}`} className="btn btn-secondary btn-sm">
                      Exchange Details <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>

                {req.message && (
                  <div
                    className="card-elevated"
                    style={{ marginTop: 12, fontSize: '0.88rem', color: 'var(--text-secondary)' }}
                  >
                    “{req.message}”
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
