import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Repeat, Star, CheckCircle2, ArrowRight } from 'lucide-react';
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
import { SendExchangeModal } from '../components/Modals';

export const FindMatchesPage = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [mutualOnly, setMutualOnly] = useState(false);
  const [skillFilter, setSkillFilter] = useState('');
  const [selectedMatch, setSelectedMatch] = useState(null);

  const loadMatches = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/matches', {
        params: {
          mutualOnly: mutualOnly ? 'true' : 'false',
          ...(skillFilter.trim() ? { skill: skillFilter.trim() } : {}),
        },
      });
      setMatches(res.data.data.matches || []);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMatches();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mutualOnly]);

  return (
    <div>
      <PageHeader
        title="Intelligent Skill Matching"
        subtitle="Deterministic compatibility scoring (0–100) prioritizing mutual two-way skill exchanges."
        actions={
          <Link to="/settings" className="btn btn-secondary">
            Update My Skills
          </Link>
        }
      />

      <div className="card" style={{ marginBottom: 20 }}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadMatches();
          }}
          style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}
        >
          <input
            className="input"
            style={{ maxWidth: 280 }}
            placeholder="Filter by partner's skill (e.g. Figma)"
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
          />
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={mutualOnly}
              onChange={(e) => setMutualOnly(e.target.checked)}
            />
            Mutual two-way swaps only
          </label>
          <button type="submit" className="btn btn-primary btn-sm">
            Apply Filter
          </button>
        </form>
      </div>

      <ErrorBanner message={error} onRetry={loadMatches} />
      <SuccessBanner message={success} />

      {loading ? (
        <LoadingState label="Computing compatibility scores..." />
      ) : matches.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No compatible matches found"
          description="Make sure you have added both Skills to Teach and Skills to Learn in your Account Settings."
          action={
            <Link to="/settings" className="btn btn-primary btn-sm">
              Configure Skills
            </Link>
          }
        />
      ) : (
        <div className="grid-2">
          {matches.map((m) => (
            <div key={m.user._id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Avatar src={m.user.avatar?.url} name={m.user.fullName} size={46} />
                  <div>
                    <Link to={`/profile/${m.user._id}`} style={{ fontWeight: 700, fontSize: '1.02rem' }}>
                      {m.user.fullName}
                    </Link>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      @{m.user.username} · {m.user.preferredMode}
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <Badge variant={m.isMutualExchange ? 'success' : 'blue'}>
                    {m.matchScore}% Match
                  </Badge>
                  {m.isMutualExchange && (
                    <div style={{ fontSize: '0.72rem', color: '#6ee7b7', marginTop: 4, fontWeight: 600 }}>
                      Mutual 2-Way Exchange
                    </div>
                  )}
                </div>
              </div>

              <div className="grid-2" style={{ marginBottom: 14 }}>
                <div className="card-elevated">
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginBottom: 6 }}>
                    You Can Learn
                  </div>
                  {m.skillsYouCanLearn.length ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {m.skillsYouCanLearn.map((s) => (
                        <Badge key={s.skill} variant="violet">
                          {s.skill} ({s.theirLevel})
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {m.user.skillsToTeach?.slice(0, 2).map((s) => s.name).join(', ') || 'None listed'}
                    </span>
                  )}
                </div>

                <div className="card-elevated">
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginBottom: 6 }}>
                    You Can Teach in Return
                  </div>
                  {m.skillsYouCanTeach.length ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {m.skillsYouCanTeach.map((s) => (
                        <Badge key={s.skill} variant="blue">
                          {s.skill}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      Credit-based swap available
                    </span>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <CheckCircle2 size={14} /> Experience: {m.experienceCompatibility}
                </span>
                <span>·</span>
                <span>Availability: {m.availabilityCompatibility}</span>
                <span>·</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--warning)' }}>
                  <Star size={14} fill="currentColor" />{' '}
                  {m.user.ratingAverage ? m.user.ratingAverage.toFixed(1) : 'New'}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <Link to={`/profile/${m.user._id}`} className="btn btn-secondary btn-sm">
                  View Profile <ArrowRight size={14} />
                </Link>
                <button className="btn btn-primary btn-sm" onClick={() => setSelectedMatch(m)}>
                  <Repeat size={14} /> Send Exchange Request
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <SendExchangeModal
        open={Boolean(selectedMatch)}
        onClose={() => setSelectedMatch(null)}
        receiver={selectedMatch?.user}
        defaultRequestedSkill={selectedMatch?.skillsYouCanLearn?.[0]?.skill || ''}
        onSuccess={() => setSuccess('Exchange request sent successfully!')}
      />
    </div>
  );
};
