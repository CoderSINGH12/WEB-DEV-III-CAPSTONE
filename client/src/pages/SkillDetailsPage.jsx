import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Edit3, Flag, Repeat, Star, Trash2 } from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Avatar,
  Badge,
  ErrorBanner,
  LoadingState,
  SuccessBanner,
} from '../components/UI';
import { ReportModal, SendExchangeModal, SkillFormModal } from '../components/Modals';

export const SkillDetailsPage = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [skill, setSkill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [exchangeOpen, setExchangeOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const loadSkill = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/skills/${id}`);
      setSkill(res.data.data.skill);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSkill();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Delete this skill listing permanently?')) return;
    try {
      await api.delete(`/skills/${id}`);
      navigate('/explore');
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  if (loading) return <LoadingState label="Loading skill details..." />;
  if (error && !skill) return <ErrorBanner message={error} onRetry={loadSkill} />;

  const isOwner = user?._id === skill?.owner?._id;

  return (
    <div className={!isAuthenticated ? 'container' : ''} style={!isAuthenticated ? { padding: '36px 24px' } : {}}>
      <Link to="/explore" className="btn btn-ghost btn-sm" style={{ marginBottom: 16 }}>
        <ArrowLeft size={15} /> Back to Marketplace
      </Link>

      <ErrorBanner message={error} />
      <SuccessBanner message={success} />

      <div className="grid-3" style={{ gridTemplateColumns: '2fr 1fr' }}>
        <div className="card">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            <Badge variant="violet">{skill.categoryName}</Badge>
            <Badge variant="blue">{skill.experienceLevel}</Badge>
            <Badge variant="neutral">{skill.teachingMode}</Badge>
          </div>

          <h1 style={{ fontSize: '1.7rem', fontWeight: 700, marginBottom: 14 }}>{skill.title}</h1>
          <p style={{ color: 'var(--text-secondary)', whiteSpace: 'pre-line', marginBottom: 22 }}>
            {skill.description}
          </p>

          <div className="grid-2" style={{ marginBottom: 20 }}>
            <div className="card-elevated">
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Availability</div>
              <div style={{ fontWeight: 600, marginTop: 4 }}>{skill.availability}</div>
            </div>
            <div className="card-elevated">
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Listing Views</div>
              <div style={{ fontWeight: 600, marginTop: 4 }}>{skill.viewsCount} views</div>
            </div>
          </div>

          {skill.desiredExchangeSkills?.length > 0 && (
            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>
                Desired Skills in Return
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {skill.desiredExchangeSkills.map((item) => (
                  <Badge key={item} variant="success">
                    {item}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {skill.tags?.length > 0 && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {skill.tags.map((t) => (
                <Badge key={t} variant="neutral">
                  #{t}
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* Owner Sidebar */}
        <div className="card" style={{ height: 'fit-content' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
            <Avatar src={skill.owner?.avatar?.url} name={skill.owner?.fullName} size={50} />
            <div>
              <Link to={`/profile/${skill.owner?._id}`} style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                {skill.owner?.fullName}
              </Link>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                @{skill.owner?.username}
              </div>
            </div>
          </div>

          {skill.owner?.bio && (
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
              {skill.owner.bio}
            </p>
          )}

          <div style={{ display: 'flex', gap: 12, fontSize: '0.84rem', marginBottom: 18, color: 'var(--text-secondary)' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--warning)' }}>
              <Star size={14} fill="currentColor" />
              {skill.owner?.ratingAverage ? skill.owner.ratingAverage.toFixed(1) : 'New'}
            </span>
            <span>·</span>
            <span>{skill.owner?.completedSessionsCount || 0} sessions</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {isOwner ? (
              <>
                <button className="btn btn-secondary" onClick={() => setEditOpen(true)}>
                  <Edit3 size={15} /> Edit Listing
                </button>
                <button className="btn btn-danger" onClick={handleDelete}>
                  <Trash2 size={15} /> Delete Listing
                </button>
              </>
            ) : isAuthenticated ? (
              <>
                <button className="btn btn-primary" onClick={() => setExchangeOpen(true)}>
                  <Repeat size={16} /> Request Skill Exchange
                </button>
                <Link to={`/profile/${skill.owner?._id}`} className="btn btn-secondary">
                  View Full Profile
                </Link>
                <button className="btn btn-ghost btn-sm" onClick={() => setReportOpen(true)}>
                  <Flag size={14} /> Report Listing
                </button>
              </>
            ) : (
              <Link to="/login" className="btn btn-primary">
                Log in to Propose Swap
              </Link>
            )}
          </div>
        </div>
      </div>

      <SendExchangeModal
        open={exchangeOpen}
        onClose={() => setExchangeOpen(false)}
        receiver={skill.owner}
        defaultRequestedSkill={skill.title}
        defaultRequestedSkillId={skill._id}
        onSuccess={() => setSuccess('Exchange request sent! Track it in Outgoing Requests.')}
      />

      <SkillFormModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        initialSkill={skill}
        onSaved={loadSkill}
      />

      <ReportModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        targetType="Skill"
        targetId={skill._id}
        targetLabel={skill.title}
      />
    </div>
  );
};
