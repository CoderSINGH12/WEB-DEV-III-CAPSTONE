import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Layers,
  Repeat,
  CheckCircle2,
  Flag,
  Activity,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import api, { extractErrorMessage } from '../services/api';
import { ErrorBanner, LoadingState, PageHeader, StatCard } from '../components/UI';

const CHART_COLORS = ['#7c3aed', '#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#06b6d4'];

export const AdminDashboardPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/analytics');
      setAnalytics(res.data.data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  if (loading) return <LoadingState label="Running MongoDB aggregation analytics..." />;

  const cards = analytics?.cards || {};
  const charts = analytics?.charts || {};

  return (
    <div>
      <PageHeader
        title="Administrator Analytics Dashboard"
        subtitle="Real-time platform metrics powered by MongoDB aggregation pipelines."
        actions={
          <>
            <Link to="/admin/users" className="btn btn-secondary btn-sm">
              Manage Users
            </Link>
            <Link to="/admin/reports" className="btn btn-primary btn-sm">
              Open Reports ({cards.openReports || 0})
            </Link>
          </>
        }
      />

      <ErrorBanner message={error} onRetry={loadAnalytics} />

      <div className="grid-4" style={{ marginBottom: 22 }}>
        <StatCard
          label="Total Users"
          value={cards.totalUsers ?? 0}
          hint={`${cards.activeUsers ?? 0} active · ${cards.suspendedUsers ?? 0} suspended`}
          icon={Users}
          accent="violet"
        />
        <StatCard
          label="Total Skills Listed"
          value={cards.totalSkills ?? 0}
          hint={`${cards.totalCategories ?? 0} active categories`}
          icon={Layers}
          accent="blue"
        />
        <StatCard
          label="Exchange Requests"
          value={cards.totalRequests ?? 0}
          hint={`${cards.successfulExchanges ?? 0} accepted/completed swaps`}
          icon={Repeat}
          accent="violet"
        />
        <StatCard
          label="Completed Sessions"
          value={cards.completedSessions ?? 0}
          hint={`${cards.completionRate ?? 0}% session completion rate`}
          icon={CheckCircle2}
          accent="success"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid-2" style={{ marginBottom: 22 }}>
        <div className="card">
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 14 }}>
            User Registration Trends (Monthly)
          </h3>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <AreaChart data={charts.registrationTrends || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="label" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ background: '#111827', border: '1px solid #334155', borderRadius: 8 }}
                />
                <Area type="monotone" dataKey="users" stroke="#7c3aed" fill="rgba(124,58,237,0.28)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 14 }}>
            Weekly Exchange Activity (Last 7 Days)
          </h3>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={charts.weeklyExchangeActivity || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ background: '#111827', border: '1px solid #334155', borderRadius: 8 }}
                />
                <Bar dataKey="requests" name="Total Requests" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="accepted" name="Accepted" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid-2" style={{ marginBottom: 22 }}>
        <div className="card">
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 14 }}>
            Most Active Categories
          </h3>
          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer>
              <BarChart data={charts.topCategories || []} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis type="number" stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <YAxis dataKey="category" type="category" stroke="#94a3b8" fontSize={11} width={125} />
                <Tooltip
                  contentStyle={{ background: '#111827', border: '1px solid #334155', borderRadius: 8 }}
                />
                <Bar dataKey="count" name="Listings" fill="#7c3aed" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 14 }}>
            Session Status & Completion Breakdown
          </h3>
          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={(charts.sessionBreakdown || []).filter((s) => s.count > 0)}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={({ status, count }) => `${status}: ${count}`}
                >
                  {(charts.sessionBreakdown || []).map((_, index) => (
                    <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#111827', border: '1px solid #334155', borderRadius: 8 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Popular Skills & Credit Activity */}
      <div className="grid-2">
        <div className="card">
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 12 }}>
            Most Popular Skills (By Views)
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {(charts.popularSkills || []).map((s) => (
              <div
                key={s.title}
                className="card-elevated"
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{s.title}</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{s.category}</div>
                </div>
                <span className="badge badge-blue">{s.views} views</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Activity size={17} /> Credit System Ledger Summary
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {(charts.creditSummary || []).map((c) => (
              <div
                key={c.type}
                className="card-elevated"
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{c.type}</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{c.count} transactions</div>
                </div>
                <span className="badge badge-violet">{c.totalAmount} credits</span>
              </div>
            ))}
          </div>

          {analytics?.suspiciousCredits?.length > 0 && (
            <div style={{ marginTop: 14, padding: 12, borderRadius: 8, background: 'var(--warning-soft)' }}>
              <div style={{ fontWeight: 600, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Flag size={14} /> High-Velocity Credit Accounts Detected
              </div>
              {analytics.suspiciousCredits.map((sc) => (
                <div key={sc.userId} style={{ fontSize: '0.8rem', marginTop: 4 }}>
                  @{sc.username}: {sc.txCount} txs / {sc.totalNet} net credits
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
