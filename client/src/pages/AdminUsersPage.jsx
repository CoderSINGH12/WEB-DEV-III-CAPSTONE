import { useEffect, useState } from 'react';
import { Search, ShieldAlert, ShieldCheck, Coins } from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import {
  Avatar,
  Badge,
  ErrorBanner,
  LoadingState,
  Modal,
  PageHeader,
  SuccessBanner,
} from '../components/UI';

export const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [creditTarget, setCreditTarget] = useState(null);
  const [creditAmount, setCreditAmount] = useState(2);
  const [creditReason, setCreditReason] = useState('');

  const loadUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/users', {
        params: {
          ...(search.trim() ? { search: search.trim() } : {}),
          ...(statusFilter ? { status: statusFilter } : {}),
        },
      });
      setUsers(res.data.data.users || []);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const toggleStatus = async (user) => {
    const nextStatus = user.status === 'active' ? 'suspended' : 'active';
    setError('');
    setSuccess('');
    try {
      await api.put(`/admin/users/${user._id}/status`, { status: nextStatus });
      setSuccess(`Updated ${user.fullName} status to ${nextStatus}.`);
      loadUsers();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleAdjustCredits = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/admin/users/${creditTarget._id}/credits`, {
        amount: Number(creditAmount),
        reason: creditReason,
      });
      setCreditTarget(null);
      setCreditReason('');
      setSuccess('Skill credits adjusted in ledger.');
      loadUsers();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div>
      <PageHeader
        title="Admin User Management"
        subtitle="Search registered users, suspend or activate accounts, and audit skill credit balances."
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          loadUsers();
        }}
        className="card"
        style={{ marginBottom: 18, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}
      >
        <input
          className="input"
          style={{ maxWidth: 280 }}
          placeholder="Search name, username, or email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="select"
          style={{ maxWidth: 180 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>
        <button type="submit" className="btn btn-primary btn-sm">
          <Search size={14} /> Search
        </button>
      </form>

      <ErrorBanner message={error} onRetry={loadUsers} />
      <SuccessBanner message={success} />

      {loading ? (
        <LoadingState label="Loading users..." />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Status</th>
                <th>Credits</th>
                <th>Sessions</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <Avatar src={u.avatar?.url} name={u.fullName} size={34} />
                      <div>
                        <div style={{ fontWeight: 600 }}>{u.fullName}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          @{u.username} · {u.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <Badge variant={u.role === 'admin' ? 'violet' : 'neutral'}>{u.role}</Badge>
                  </td>
                  <td>
                    <Badge variant={u.status === 'active' ? 'success' : 'danger'}>{u.status}</Badge>
                  </td>
                  <td className="mono">{u.skillCredits}</td>
                  <td>{u.completedSessionsCount}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {u.role !== 'admin' && (
                        <>
                          <button
                            className={`btn btn-sm ${u.status === 'active' ? 'btn-danger' : 'btn-success'}`}
                            onClick={() => toggleStatus(u)}
                          >
                            {u.status === 'active' ? (
                              <>
                                <ShieldAlert size={13} /> Suspend
                              </>
                            ) : (
                              <>
                                <ShieldCheck size={13} /> Activate
                              </>
                            )}
                          </button>
                          <button
                            className="btn btn-sm btn-secondary"
                            onClick={() => setCreditTarget(u)}
                          >
                            <Coins size={13} /> Credits
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={Boolean(creditTarget)}
        onClose={() => setCreditTarget(null)}
        title={`Adjust Credits — ${creditTarget?.fullName || ''}`}
      >
        <form onSubmit={handleAdjustCredits}>
          <div className="form-group">
            <label className="form-label">Credit Delta (positive or negative integer)</label>
            <input
              type="number"
              className="input"
              required
              value={creditAmount}
              onChange={(e) => setCreditAmount(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Reason (recorded in audit ledger)</label>
            <input
              className="input"
              required
              value={creditReason}
              onChange={(e) => setCreditReason(e.target.value)}
              placeholder="e.g., Dispute resolution / Bonus"
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setCreditTarget(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Apply Adjustment
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
