import { useEffect, useState } from 'react';
import { Coins, TrendingUp, TrendingDown } from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import {
  Badge,
  EmptyState,
  ErrorBanner,
  LoadingState,
  PageHeader,
  StatCard,
} from '../components/UI';

export const CreditsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/credits/history')
      .then((res) => setData(res.data.data))
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState label="Loading skill credit ledger..." />;

  const transactions = data?.transactions || [];

  return (
    <div>
      <PageHeader
        title="Skill Credit Ledger"
        subtitle="Non-monetary learning incentives earned by teaching peers and used for credit-based sessions."
      />

      <ErrorBanner message={error} />

      <div className="grid-3" style={{ marginBottom: 22 }}>
        <StatCard
          label="Current Balance"
          value={data?.balance ?? 0}
          hint="Available skill credits"
          icon={Coins}
          accent="violet"
        />
        <StatCard
          label="Total Earned"
          value={`+${data?.earned ?? 0}`}
          hint="Welcome bonus + teaching rewards (+2/session)"
          icon={TrendingUp}
          accent="success"
        />
        <StatCard
          label="Total Spent"
          value={data?.spent ?? 0}
          hint="Credit-based learning sessions"
          icon={TrendingDown}
          accent="blue"
        />
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ fontSize: '0.96rem', fontWeight: 600, marginBottom: 6 }}>How Skill Credits Work</h3>
        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
          Every new member receives +5 starter credits. When both participants confirm completion of a
          teaching session, the teacher automatically earns +2 credits via an idempotent ledger entry.
          Credits can be used for 1-credit learning sessions when a two-way swap is unavailable.
        </p>
      </div>

      {transactions.length === 0 ? (
        <EmptyState icon={Coins} title="No credit transactions yet" description="Your ledger entries will appear here." />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Description</th>
                <th>Amount</th>
                <th>Balance After</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx._id}>
                  <td style={{ color: 'var(--text-secondary)' }}>
                    {new Date(tx.createdAt).toLocaleString()}
                  </td>
                  <td>
                    <Badge variant={tx.amount > 0 ? 'success' : 'warning'}>{tx.type}</Badge>
                  </td>
                  <td>{tx.description}</td>
                  <td style={{ fontWeight: 700, color: tx.amount > 0 ? 'var(--success)' : 'var(--warning)' }}>
                    {tx.amount > 0 ? `+${tx.amount}` : tx.amount}
                  </td>
                  <td className="mono">{tx.balanceAfter}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
