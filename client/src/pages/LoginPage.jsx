import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, Theater, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../services/api';
import { ErrorBanner } from '../components/UI';
import DemoPersonaSwitcher from '../components/DemoPersonaSwitcher';

const IS_DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true';

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showSwitcher, setShowSwitcher] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const user = await login(email, password);
      const from = location.state?.from?.pathname;
      if (from) {
        navigate(from, { replace: true });
      } else {
        navigate(user.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail, demoPass = 'DemoUser@2026') => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <div className="card" style={{ width: '100%', maxWidth: 440, padding: 28 }}>
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 22 }}>
          <div className="brand-mark">S</div>
          <span className="brand-text">SkillSwap</span>
        </Link>

        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 6 }}>Welcome back</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 20 }}>
          Sign in to manage your skill exchanges, sessions, and live chats.
        </p>

        <ErrorBanner message={error} />

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="input"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="input"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: 6 }}
            disabled={submitting}
          >
            <LogIn size={16} />
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {IS_DEMO_MODE && (
          <div
            style={{
              marginTop: 20,
              paddingTop: 16,
              borderTop: '1px solid var(--border-subtle)',
            }}
          >
            {/* Persona Switcher CTA */}
            <button
              onClick={() => setShowSwitcher(true)}
              style={{
                width: '100%', padding: '10px 16px', marginBottom: 12,
                background: 'linear-gradient(135deg,rgba(124,58,237,0.2),rgba(59,130,246,0.12))',
                border: '1px solid rgba(124,58,237,0.5)',
                borderRadius: 10, cursor: 'pointer', color: 'var(--text-primary)',
                display: 'flex', alignItems: 'center', gap: 10,
                transition: 'var(--transition)',
              }}
            >
              <span style={{ fontSize: '1.2rem' }}>🎭</span>
              <div style={{ flex: 1, textAlign: 'left' }}>
                <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>Browse All Demo Personas</div>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                  14 accounts • 5 skill-exchange journeys
                </div>
              </div>
              <ArrowRight size={15} color="var(--accent-violet)" />
            </button>

            {/* Quick-fill shortcuts */}
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 8 }}>
              Quick login — demo accounts (password: DemoUser@2026):
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {[
                { label: 'Aarav (JS)', email: 'aarav.demo@skillswap.dev' },
                { label: 'Riya (UI/UX)', email: 'riya.demo@skillswap.dev' },
                { label: 'Rahul (React)', email: 'rahul.demo@skillswap.dev' },
                { label: 'Admin', email: 'admin.demo@skillswap.dev' },
              ].map((d) => (
                <button
                  key={d.email}
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => fillDemo(d.email)}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {!IS_DEMO_MODE && (
          <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border-subtle)' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 8 }}>
              Quick fill demo accounts (after running seed):
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-sm btn-secondary" onClick={() => fillDemo('aarav.demo@skillswap.dev')}>
                Student A (JS)
              </button>
              <button type="button" className="btn btn-sm btn-secondary" onClick={() => fillDemo('riya.demo@skillswap.dev')}>
                Student B (UI/UX)
              </button>
              <button type="button" className="btn btn-sm btn-secondary" onClick={() => fillDemo('admin.demo@skillswap.dev')}>
                Admin
              </button>
            </div>
          </div>
        )}

        <p style={{ textAlign: 'center', fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: 20 }}>
          Don&apos;t have an account?{' '}
          <Link to="/register" style={{ color: '#a78bfa', fontWeight: 600 }}>
            Create one
          </Link>
        </p>
      </div>

      {showSwitcher && <DemoPersonaSwitcher onClose={() => setShowSwitcher(false)} />}
    </div>
  );
};
