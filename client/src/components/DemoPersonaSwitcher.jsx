import { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Search, Users, Shield, Zap, MapPin, Star, ArrowRight, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DEMO_PERSONAS, DEMO_PASSWORD, DEMO_JOURNEYS } from '../data/demoPersonas';

/* ─────────────────────────── helpers ─────────────────────────── */
const getInitials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

const expColor = (level) => {
  const map = { Expert: 'var(--accent-violet)', Advanced: 'var(--accent-blue)', Intermediate: 'var(--success)', Beginner: 'var(--text-muted)' };
  return map[level] || 'var(--text-muted)';
};

/* ─────────────────────────── sub-components ─────────────────────────── */
const SkillTag = ({ label, variant = 'teach' }) => (
  <span
    style={{
      display: 'inline-block',
      padding: '2px 8px',
      borderRadius: 6,
      fontSize: '0.7rem',
      fontWeight: 600,
      background: variant === 'teach' ? 'var(--accent-violet-soft)' : 'var(--accent-blue-soft)',
      color: variant === 'teach' ? 'var(--accent-violet)' : 'var(--accent-blue)',
      border: `1px solid ${variant === 'teach' ? 'rgba(124,58,237,0.3)' : 'rgba(59,130,246,0.3)'}`,
      whiteSpace: 'nowrap',
    }}
  >
    {label}
  </span>
);

const PersonaCard = ({ persona, isActive, onSelect, switching }) => {
  const initials = getInitials(persona.fullName);
  const isLoading = switching === persona.email;

  return (
    <div
      style={{
        background: 'var(--bg-elevated)',
        border: `1.5px solid ${isActive ? 'var(--accent-violet)' : 'var(--border-subtle)'}`,
        borderRadius: 'var(--radius-md)',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        cursor: 'pointer',
        transition: 'var(--transition)',
        boxShadow: isActive ? `0 0 0 3px var(--accent-violet-soft)` : 'none',
        position: 'relative',
        overflow: 'hidden',
      }}
      onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.borderColor = 'var(--border-strong)'; }}
      onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.borderColor = 'var(--border-subtle)'; }}
    >
      {/* colour accent strip */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: persona.color, borderRadius: '12px 12px 0 0' }} />

      {/* header row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
        <div
          style={{
            width: 42, height: 42, borderRadius: '50%', flexShrink: 0,
            background: persona.color + '33',
            border: `2px solid ${persona.color}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: '0.95rem', color: persona.color,
          }}
        >
          {initials}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-primary)' }}>{persona.fullName}</span>
            <span style={{
              fontSize: '0.65rem', fontWeight: 700, padding: '1px 6px', borderRadius: 4,
              background: 'var(--accent-violet-soft)', color: 'var(--accent-violet)',
              border: '1px solid rgba(124,58,237,0.3)',
            }}>DEMO</span>
            {persona.role === 'admin' && (
              <span style={{
                fontSize: '0.65rem', fontWeight: 700, padding: '1px 6px', borderRadius: 4,
                background: 'var(--danger-soft)', color: 'var(--danger)',
                border: '1px solid rgba(239,68,68,0.3)',
              }}>ADMIN</span>
            )}
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: 4 }}>
            <MapPin size={11} />
            {persona.location}
          </div>
        </div>
        {isActive && <CheckCircle size={18} color="var(--accent-violet)" />}
      </div>

      {/* exp + credits */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <span style={{ fontSize: '0.72rem', fontWeight: 600, color: expColor(persona.experienceLevel) }}>
          ● {persona.experienceLevel}
        </span>
        <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
          ⚡ {persona.skillCredits} credits
        </span>
      </div>

      {/* bio */}
      <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.45, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
        {persona.bio}
      </p>

      {/* skills */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 600, minWidth: 42 }}>Teaches</span>
          {persona.skillsToTeach.slice(0, 2).map((s) => <SkillTag key={s} label={s} variant="teach" />)}
          {persona.skillsToTeach.length > 2 && <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>+{persona.skillsToTeach.length - 2}</span>}
        </div>
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 600, minWidth: 42 }}>Learns</span>
          {persona.skillsToLearn.slice(0, 2).map((s) => <SkillTag key={s} label={s} variant="learn" />)}
        </div>
      </div>

      {/* availability */}
      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>🗓 {persona.availability}</div>

      {/* switch button */}
      <button
        onClick={(e) => { e.stopPropagation(); onSelect(persona); }}
        disabled={isLoading || isActive}
        style={{
          marginTop: 2, padding: '7px 14px',
          background: isActive ? 'var(--success-soft)' : 'var(--accent-violet)',
          color: isActive ? 'var(--success)' : '#fff',
          border: isActive ? '1px solid var(--success)' : 'none',
          borderRadius: 8, fontWeight: 600, fontSize: '0.8rem',
          cursor: isActive ? 'default' : 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          transition: 'var(--transition)',
          opacity: isLoading ? 0.7 : 1,
        }}
      >
        {isLoading ? (
          <><div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> Switching…</>
        ) : isActive ? (
          <><CheckCircle size={14} /> Active Persona</>
        ) : (
          <>Switch to {persona.fullName.split(' ')[0]} <ArrowRight size={13} /></>
        )}
      </button>
    </div>
  );
};

const JourneyCard = ({ journey, onSelect }) => {
  const pA = DEMO_PERSONAS.find((p) => p.email === journey.personaA);
  const pB = DEMO_PERSONAS.find((p) => p.email === journey.personaB);
  if (!pA || !pB) return null;

  return (
    <div style={{
      background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-md)', padding: '16px 20px',
      display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 200 }}>
        <div style={{ width: 36, height: 36, borderRadius: '50%', background: pA.color + '33', border: `2px solid ${pA.color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem', color: pA.color }}>
          {getInitials(pA.fullName)}
        </div>
        <div>
          <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{pA.fullName.split(' ')[0]}</div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{pA.skillsToTeach[0]}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0 8px', color: 'var(--accent-violet)' }}>
          <span style={{ fontSize: '1.1rem' }}>⇄</span>
          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{journey.scoreHint}</span>
        </div>
        <div>
          <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{pB.fullName.split(' ')[0]}</div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{pB.skillsToTeach[0]}</div>
        </div>
        <div style={{ width: 36, height: 36, borderRadius: '50%', background: pB.color + '33', border: `2px solid ${pB.color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem', color: pB.color }}>
          {getInitials(pB.fullName)}
        </div>
      </div>
      <div style={{ flex: 2, minWidth: 160 }}>
        <div style={{ fontWeight: 600, fontSize: '0.88rem', marginBottom: 3 }}>{journey.label}</div>
        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{journey.description}</div>
      </div>
      <button
        onClick={() => onSelect(pA)}
        style={{
          padding: '7px 14px', background: 'var(--accent-violet)', color: '#fff',
          border: 'none', borderRadius: 8, fontWeight: 600, fontSize: '0.8rem',
          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
        }}
      >
        <Zap size={13} /> Start Journey
      </button>
    </div>
  );
};

/* ─────────────────────────── main modal ─────────────────────────── */
export default function DemoPersonaSwitcher({ onClose }) {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('all'); // 'all' | 'learners' | 'admin' | 'journeys'
  const [switching, setSwitching] = useState(null); // email currently switching
  const [error, setError] = useState('');

  const filteredPersonas = useMemo(() => {
    let list = DEMO_PERSONAS;
    if (tab === 'learners') list = list.filter((p) => p.role === 'user');
    if (tab === 'admin') list = list.filter((p) => p.role === 'admin');
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.fullName.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q) ||
          p.skillsToTeach.some((s) => s.toLowerCase().includes(q)) ||
          p.skillsToLearn.some((s) => s.toLowerCase().includes(q))
      );
    }
    return list;
  }, [tab, search]);

  const handleSelect = useCallback(
    async (persona) => {
      if (switching) return;
      setSwitching(persona.email);
      setError('');
      try {
        await login(persona.email, DEMO_PASSWORD);
        onClose?.();
        navigate(persona.role === 'admin' ? '/admin' : '/dashboard');
      } catch (err) {
        setError(err?.response?.data?.message || 'Login failed. Is the backend running?');
      } finally {
        setSwitching(null);
      }
    },
    [login, navigate, onClose, switching]
  );

  const TABS = [
    { id: 'all', label: 'All Personas', icon: <Users size={14} />, count: DEMO_PERSONAS.length },
    { id: 'learners', label: 'Learners', icon: <Star size={14} />, count: DEMO_PERSONAS.filter((p) => p.role === 'user').length },
    { id: 'admin', label: 'Admin', icon: <Shield size={14} />, count: 1 },
    { id: 'journeys', label: 'Demo Journeys', icon: <Zap size={14} />, count: DEMO_JOURNEYS.length },
  ];

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(9,13,22,0.88)', backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
        padding: '24px 16px', overflowY: 'auto',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}
    >
      <div
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: '0 24px 64px rgba(0,0,0,0.6)',
          width: '100%', maxWidth: 960,
          display: 'flex', flexDirection: 'column', gap: 0,
          overflow: 'hidden',
        }}
      >
        {/* ── HEADER ── */}
        <div style={{
          padding: '20px 24px', borderBottom: '1px solid var(--border-subtle)',
          background: 'linear-gradient(135deg,rgba(124,58,237,0.12),rgba(59,130,246,0.06))',
          display: 'flex', alignItems: 'center', gap: 14,
        }}>
          <div style={{
            width: 42, height: 42, borderRadius: 10,
            background: 'var(--accent-violet-soft)',
            border: '1px solid rgba(124,58,237,0.4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.3rem',
          }}>🎭</div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontWeight: 800, fontSize: '1.15rem', marginBottom: 2 }}>Demo Persona Switcher</h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Switch between {DEMO_PERSONAS.length} demo accounts to explore every feature of SkillSwap.
              All accounts use password <code style={{ background: 'var(--bg-elevated)', padding: '1px 5px', borderRadius: 4, fontSize: '0.8rem' }}>DemoUser@2026</code>
            </p>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', color: 'var(--text-primary)', borderRadius: 8, padding: '6px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* ── TABS + SEARCH ── */}
        <div style={{ padding: '12px 24px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', flex: 1 }}>
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => { setTab(t.id); setSearch(''); }}
                style={{
                  padding: '5px 12px', borderRadius: 8, border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem',
                  display: 'flex', alignItems: 'center', gap: 5,
                  background: tab === t.id ? 'var(--accent-violet)' : 'var(--bg-elevated)',
                  color: tab === t.id ? '#fff' : 'var(--text-secondary)',
                  transition: 'var(--transition)',
                }}
              >
                {t.icon} {t.label}
                <span style={{ background: 'rgba(255,255,255,0.18)', borderRadius: 4, padding: '0 4px', fontSize: '0.7rem' }}>{t.count}</span>
              </button>
            ))}
          </div>
          {tab !== 'journeys' && (
            <div style={{ position: 'relative', minWidth: 220 }}>
              <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, skill, location…"
                style={{
                  width: '100%', padding: '7px 10px 7px 30px',
                  background: 'var(--bg-input)', border: '1px solid var(--border-subtle)',
                  borderRadius: 8, color: 'var(--text-primary)', fontSize: '0.82rem',
                }}
              />
            </div>
          )}
        </div>

        {/* ── ERROR ── */}
        {error && (
          <div style={{ margin: '12px 24px 0', padding: '10px 14px', background: 'var(--danger-soft)', border: '1px solid var(--danger)', borderRadius: 8, color: 'var(--danger)', fontSize: '0.84rem' }}>
            ⚠️ {error}
          </div>
        )}

        {/* ── CURRENT USER BANNER ── */}
        {user && (
          <div style={{ margin: '12px 24px 0', padding: '8px 14px', background: 'var(--success-soft)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 8, fontSize: '0.8rem', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <CheckCircle size={14} /> Currently logged in as <strong>{user.fullName}</strong> ({user.email})
          </div>
        )}

        {/* ── CONTENT ── */}
        <div style={{ padding: '20px 24px', overflowY: 'auto', maxHeight: '60vh' }}>
          {tab === 'journeys' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: 4 }}>
                These 5 curated journeys showcase mutual skill exchanges. Click <strong>Start Journey</strong> to log in as the first participant.
              </p>
              {DEMO_JOURNEYS.map((j) => (
                <JourneyCard key={j.id} journey={j} onSelect={handleSelect} />
              ))}
            </div>
          ) : filteredPersonas.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
              <Users size={36} style={{ opacity: 0.3, marginBottom: 10 }} />
              <div>No personas match "{search}"</div>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: 14,
            }}>
              {filteredPersonas.map((persona) => (
                <PersonaCard
                  key={persona.email}
                  persona={persona}
                  isActive={user?.email === persona.email}
                  onSelect={handleSelect}
                  switching={switching}
                />
              ))}
            </div>
          )}
        </div>

        {/* ── FOOTER ── */}
        <div style={{
          padding: '12px 24px', borderTop: '1px solid var(--border-subtle)',
          background: 'var(--bg-elevated)', fontSize: '0.75rem', color: 'var(--text-muted)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8,
        }}>
          <span>🔒 Demo accounts are isolated in <code style={{ background: 'var(--bg-canvas)', padding: '1px 5px', borderRadius: 4 }}>skillswap_demo</code> database. Real user data is never affected.</span>
          <span>Shared password: <strong style={{ color: 'var(--text-secondary)' }}>DemoUser@2026</strong></span>
        </div>
      </div>
    </div>
  );
}
