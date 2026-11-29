import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  MapPin,
  GraduationCap,
  Github,
  Globe,
  Star,
  Repeat,
  Flag,
  Coins,
  Calendar,
} from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import {
  Avatar,
  Badge,
  ErrorBanner,
  LoadingState,
  SuccessBanner,
} from '../components/UI';
import { ReportModal, SendExchangeModal } from '../components/Modals';

export const ProfilePage = () => {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const { isUserOnline } = useSocket();
  const targetId = id || currentUser?._id;

  const [profile, setProfile] = useState(null);
  const [skills, setSkills] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [compatibility, setCompatibility] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [exchangeOpen, setExchangeOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const isOwnProfile = targetId === currentUser?._id;

  useEffect(() => {
    if (!targetId) return;
    setLoading(true);
    setError('');
    const calls = [api.get(`/users/${targetId}`)];
    if (!isOwnProfile && currentUser) {
      calls.push(api.get(`/matches/${targetId}`).catch(() => null));
    }

    Promise.all(calls)
      .then(([userRes, matchRes]) => {
        setProfile(userRes.data.data.user);
        setSkills(userRes.data.data.skills || []);
        setReviews(userRes.data.data.reviews || []);
        if (matchRes?.data?.data) {
          setCompatibility(matchRes.data.data);
        }
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [targetId, isOwnProfile, currentUser]);

  if (loading) return <LoadingState label="Loading profile..." />;
  if (error && !profile) return <ErrorBanner message={error} />;
  if (!profile) return null;

  return (
    <div>
      <ErrorBanner message={error} />
      <SuccessBanner message={success} />

      {/* Profile Header Card */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: 20,
          }}
        >
          <div style={{ display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
            <Avatar
              src={profile.avatar?.url}
              name={profile.fullName}
              size={76}
              online={isOwnProfile || isUserOnline(profile._id)}
            />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <h1 style={{ fontSize: '1.55rem', fontWeight: 700 }}>{profile.fullName}</h1>
                <Badge variant="violet">{profile.experienceLevel}</Badge>
                <Badge variant="blue">{profile.preferredMode}</Badge>
                {compatibility && (
                  <Badge variant={compatibility.isMutualExchange ? 'success' : 'violet'}>
                    {compatibility.matchScore}% Match
                  </Badge>
                )}
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: 2 }}>
                @{profile.username}
              </div>
              <div
                style={{
                  display: 'flex',
                  gap: 16,
                  flexWrap: 'wrap',
                  fontSize: '0.84rem',
                  color: 'var(--text-secondary)',
                  marginTop: 10,
                }}
              >
                {profile.location && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <MapPin size={14} /> {profile.location}
                  </span>
                )}
                {profile.education && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <GraduationCap size={14} /> {profile.education}
                  </span>
                )}
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--warning)' }}>
                  <Star size={14} fill="currentColor" />
                  {profile.ratingAverage ? `${profile.ratingAverage.toFixed(1)} (${profile.ratingCount})` : 'No ratings yet'}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Calendar size={14} /> {profile.completedSessionsCount} sessions completed
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Coins size={14} /> {profile.skillCredits} credits
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {isOwnProfile ? (
              <Link to="/settings" className="btn btn-primary btn-sm">
                Edit Profile
              </Link>
            ) : (
              <>
                <button className="btn btn-primary btn-sm" onClick={() => setExchangeOpen(true)}>
                  <Repeat size={15} /> Request Skill Swap
                </button>
                <button className="btn btn-ghost btn-sm" onClick={() => setReportOpen(true)}>
                  <Flag size={14} /> Report User
                </button>
              </>
            )}
          </div>
        </div>

        {profile.bio && (
          <p style={{ marginTop: 18, color: 'var(--text-secondary)', fontSize: '0.93rem' }}>
            {profile.bio}
          </p>
        )}

        {(profile.githubUrl || profile.portfolioUrl) && (
          <div style={{ display: 'flex', gap: 12, marginTop: 14, flexWrap: 'wrap' }}>
            {profile.githubUrl && (
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary btn-sm"
              >
                <Github size={14} /> GitHub
              </a>
            )}
            {profile.portfolioUrl && (
              <a
                href={profile.portfolioUrl}
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary btn-sm"
              >
                <Globe size={14} /> Portfolio
              </a>
            )}
          </div>
        )}
      </div>

      {/* Skills & Availability */}
      <div className="grid-2" style={{ marginBottom: 20 }}>
        <div className="card">
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 12 }}>Skills Offered to Teach</h3>
          {profile.skillsToTeach?.length ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {profile.skillsToTeach.map((s) => (
                <Badge key={s.name} variant="violet">
                  {s.name} · {s.level}
                </Badge>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem' }}>No skills listed yet.</p>
          )}
        </div>

        <div className="card">
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 12 }}>Skills Wanted to Learn</h3>
          {profile.skillsToLearn?.length ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {profile.skillsToLearn.map((s) => (
                <Badge key={s.name} variant="blue">
                  {s.name} · Goal: {s.level}
                </Badge>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.86rem' }}>No learning goals listed yet.</p>
          )}
        </div>
      </div>

      {/* Availability */}
      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 10 }}>Availability Schedule</h3>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {(profile.availability?.days || []).map((d) => (
            <Badge key={d} variant="neutral">
              {d}
            </Badge>
          ))}
          {(profile.availability?.timeSlots || []).map((slot) => (
            <Badge key={slot} variant="success">
              {slot}
            </Badge>
          ))}
        </div>
      </div>

      {/* Published Skill Listings */}
      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 14 }}>
          Published Skill Listings ({skills.length})
        </h3>
        {skills.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            No skill listings published yet.
          </p>
        ) : (
          <div className="grid-3">
            {skills.map((skill) => (
              <Link key={skill._id} to={`/skills/${skill._id}`} className="card-elevated card-hover">
                <Badge variant="violet">{skill.categoryName}</Badge>
                <div style={{ fontWeight: 600, marginTop: 8 }}>{skill.title}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                  {skill.experienceLevel} · {skill.teachingMode}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Reviews */}
      <div className="card">
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 14 }}>
          Partner Reviews ({reviews.length})
        </h3>
        {reviews.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>No reviews received yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {reviews.map((rev) => (
              <div key={rev._id} className="card-elevated">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                    {rev.reviewer?.fullName} (@{rev.reviewer?.username})
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--warning)' }}>
                    <Star size={14} fill="currentColor" /> {rev.rating}/5
                  </div>
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {!isOwnProfile && (
        <>
          <SendExchangeModal
            open={exchangeOpen}
            onClose={() => setExchangeOpen(false)}
            receiver={profile}
            onSuccess={() => setSuccess('Exchange request sent!')}
          />
          <ReportModal
            open={reportOpen}
            onClose={() => setReportOpen(false)}
            targetType="User"
            targetId={profile._id}
            targetLabel={profile.fullName}
          />
        </>
      )}
    </div>
  );
};
