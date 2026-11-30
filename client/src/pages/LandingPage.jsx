import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  Repeat,
  CalendarCheck,
  MessageSquare,
  Award,
  ShieldCheck,
  Star,
  BookOpen,
  MapPin,
  Theater,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Avatar, Badge } from '../components/UI';
import { LEARNER_PERSONAS, DEMO_PERSONAS, ADMIN_PERSONA, DEMO_JOURNEYS } from '../data/demoPersonas';
import DemoPersonaSwitcher from '../components/DemoPersonaSwitcher';

const IS_DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true';

export const LandingPage = () => {
  const { isAuthenticated, isAdmin } = useAuth();
  const [data, setData] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSwitcher, setShowSwitcher] = useState(false);
  const [preFilterPersona, setPreFilterPersona] = useState(null);

  useEffect(() => {
    Promise.all([api.get('/stats/public'), api.get('/categories')])
      .then(([statsRes, catRes]) => {
        setData(statsRes.data.data);
        setCategories(catRes.data.data.categories || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = data?.stats || {};
  const featuredSkills = data?.featuredSkills || [];
  const testimonials = data?.seededTestimonials || [];

  return (
    <>
      <div style={{ minHeight: '100vh', background: 'var(--bg-canvas)' }}>
      {/* Top Navbar */}
      <header
        style={{
          borderBottom: '1px solid var(--border-subtle)',
          background: 'rgba(9, 13, 22, 0.85)',
          backdropFilter: 'blur(12px)',
          position: 'sticky',
          top: 0,
          zIndex: 40,
        }}
      >
        <div
          className="container"
          style={{
            height: 68,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="brand-mark">S</div>
            <span className="brand-text" style={{ fontSize: '1.15rem' }}>
              SkillSwap
            </span>
          </Link>

          <nav style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Link to="/explore" className="btn btn-ghost btn-sm">
              Explore Skills
            </Link>
            {isAuthenticated ? (
              <Link to={isAdmin ? '/admin' : '/dashboard'} className="btn btn-primary btn-sm">
                Go to {isAdmin ? 'Admin Console' : 'Dashboard'} <ArrowRight size={15} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-secondary btn-sm">
                  Log in
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Get Started
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section style={{ padding: '72px 0 56px', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container" style={{ textAlign: 'center', maxWidth: 860 }}>
          <div style={{ display: 'inline-flex', marginBottom: 18 }}>
            <Badge variant="violet">
              <Sparkles size={13} /> Peer-to-Peer Skill Exchange Ecosystem
            </Badge>
          </div>
          <h1
            style={{
              fontSize: 'clamp(2.2rem, 5vw, 3.6rem)',
              fontWeight: 800,
              letterSpacing: '-0.035em',
              lineHeight: 1.12,
              marginBottom: 18,
            }}
          >
            Learn Together. Exchange Skills.{' '}
            <span style={{ color: '#a78bfa' }}>Grow Together.</span>
          </h1>
          <p
            style={{
              fontSize: '1.08rem',
              color: 'var(--text-secondary)',
              maxWidth: 660,
              margin: '0 auto 30px',
            }}
          >
            Trade what you already know for what you want to master. SkillSwap pairs compatible
            learners with intelligent two-way matching, live chat, session scheduling, and skill credits.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap' }}>
            <Link to={isAuthenticated ? '/matches' : '/register'} className="btn btn-primary">
              {isAuthenticated ? 'Find Skill Matches' : 'Start Exchanging Free'} <ArrowRight size={16} />
            </Link>
            <Link to="/explore" className="btn btn-secondary">
              Browse Marketplace
            </Link>
          </div>

          {/* Live Database Statistics */}
          <div className="grid-4" style={{ marginTop: 48, textAlign: 'left' }}>
            <div className="card">
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Active Learners</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 700, marginTop: 4 }}>
                {loading ? '—' : stats.totalLearners ?? 0}
              </div>
            </div>
            <div className="card">
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Skills Listed</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 700, marginTop: 4 }}>
                {loading ? '—' : stats.totalSkills ?? 0}
              </div>
            </div>
            <div className="card">
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Successful Swaps</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 700, marginTop: 4 }}>
                {loading ? '—' : stats.successfulExchanges ?? 0}
              </div>
            </div>
            <div className="card">
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Sessions Completed</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 700, marginTop: 4 }}>
                {loading ? '—' : stats.completedSessions ?? 0}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section style={{ padding: '64px 0', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 38 }}>
            <h2 style={{ fontSize: '1.85rem', fontWeight: 700, letterSpacing: '-0.02em' }}>
              How SkillSwap Works
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>
              From discovering a mutual match to earning verified teaching credits.
            </p>
          </div>

          <div className="grid-4">
            {[
              {
                icon: BookOpen,
                title: '1. List Your Skills',
                desc: 'Add skills you can teach and skills you want to learn with your availability and preferred mode.',
              },
              {
                icon: Repeat,
                title: '2. Smart Mutual Match',
                desc: 'Our backend scoring engine finds two-way partners (0–100 score) who want what you teach.',
              },
              {
                icon: MessageSquare,
                title: '3. Chat & Book Sessions',
                desc: 'Accept an exchange, collaborate in real-time Socket.IO chat, and schedule conflict-free sessions.',
              },
              {
                icon: Award,
                title: '4. Confirm & Earn Credits',
                desc: 'Both partners confirm completion to unlock skill credits, verified ratings, and reviews.',
              },
            ].map((item) => (
              <div key={item.title} className="card">
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    background: 'var(--accent-violet-soft)',
                    color: '#c4b5fd',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 14,
                  }}
                >
                  <item.icon size={20} />
                </div>
                <h3 style={{ fontSize: '1.02rem', fontWeight: 600, marginBottom: 8 }}>{item.title}</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section style={{ padding: '64px 0', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 26, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h2 style={{ fontSize: '1.65rem', fontWeight: 700 }}>Popular Skill Categories</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                Explore 15 curated disciplines taught by peers worldwide.
              </p>
            </div>
            <Link to="/explore" className="btn btn-secondary btn-sm">
              View All Skills <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid-3">
            {categories.slice(0, 9).map((cat) => (
              <Link
                key={cat._id}
                to={`/explore?category=${encodeURIComponent(cat.name)}`}
                className="card card-hover"
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{cat.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                    {cat.description}
                  </div>
                </div>
                <Badge variant="blue">{cat.skillCount || 0} skills</Badge>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Skills */}
      <section style={{ padding: '64px 0', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <h2 style={{ fontSize: '1.65rem', fontWeight: 700, marginBottom: 24 }}>
            Featured Marketplace Skills
          </h2>
          {featuredSkills.length === 0 ? (
            <div className="card" style={{ color: 'var(--text-secondary)' }}>
              No public skills listed yet. Register to publish the first skill!
            </div>
          ) : (
            <div className="grid-3">
              {featuredSkills.map((skill) => (
                <Link key={skill._id} to={`/skills/${skill._id}`} className="card card-hover">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                    <Badge variant="violet">{skill.categoryName}</Badge>
                    <Badge variant="neutral">{skill.experienceLevel}</Badge>
                  </div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: 8 }}>
                    {skill.title}
                  </h3>
                  <p
                    style={{
                      fontSize: '0.86rem',
                      color: 'var(--text-secondary)',
                      marginBottom: 14,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {skill.description}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Avatar src={skill.owner?.avatar?.url} name={skill.owner?.fullName} size={30} />
                    <div style={{ fontSize: '0.82rem' }}>
                      <div style={{ fontWeight: 600 }}>{skill.owner?.fullName}</div>
                      <div style={{ color: 'var(--text-muted)' }}>@{skill.owner?.username}</div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Seeded Demo Testimonials (clearly identified as seeded demo reviews from DB) */}
      {testimonials.length > 0 && (
        <section style={{ padding: '64px 0', borderBottom: '1px solid var(--border-subtle)' }}>
          <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 8 }}>
              <h2 style={{ fontSize: '1.65rem', fontWeight: 700 }}>Recent Verified Session Reviews</h2>
              <Badge variant="neutral">Seeded Demo Content</Badge>
            </div>
            <div className="grid-3">
              {testimonials.map((rev) => (
                <div key={rev._id} className="card">
                  <div style={{ display: 'flex', gap: 4, color: 'var(--warning)', marginBottom: 10 }}>
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} size={15} fill="currentColor" />
                    ))}
                  </div>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', marginBottom: 14 }}>
                    “{rev.comment}”
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Avatar src={rev.reviewer?.avatar?.url} name={rev.reviewer?.fullName} size={32} />
                    <div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                        {rev.reviewer?.fullName}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Session: {rev.session?.skillTitle || 'Skill Exchange'}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Meet Our Community Section */}
      {IS_DEMO_MODE && (
        <section style={{ padding: '72px 0', borderBottom: '1px solid var(--border-subtle)', background: 'linear-gradient(180deg,var(--bg-canvas) 0%,rgba(124,58,237,0.04) 100%)' }}>
          <div className="container">
            {/* Section Header */}
            <div style={{ textAlign: 'center', marginBottom: 42 }}>
              <div style={{ display: 'inline-flex', marginBottom: 14 }}>
                <Badge variant="violet"><Theater size={13} /> Demo Community</Badge>
              </div>
              <h2 style={{ fontSize: 'clamp(1.6rem,3.5vw,2.2rem)', fontWeight: 800, letterSpacing: '-0.025em', marginBottom: 10 }}>
                Meet Our SkillSwap Community
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', maxWidth: 580, margin: '0 auto 22px' }}>
                Explore 13 real learners and their skill-exchange journeys. Each account is fully functional — log in to experience SkillSwap from their perspective.
              </p>
              <button
                onClick={() => setShowSwitcher(true)}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 22px',
                  background: 'var(--accent-violet)', color: '#fff', border: 'none',
                  borderRadius: 10, fontWeight: 700, fontSize: '0.92rem', cursor: 'pointer',
                  transition: 'var(--transition)',
                }}
              >
                <Theater size={16} /> Browse All 14 Personas <ArrowRight size={15} />
              </button>
            </div>

            {/* Journey Pairs Banner */}
            <div style={{ marginBottom: 36 }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 14, color: 'var(--text-secondary)' }}>
                🔄 5 Mutual Skill-Exchange Journeys
              </h3>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {DEMO_JOURNEYS.map((j) => {
                  const pA = DEMO_PERSONAS.find((p) => p.email === j.personaA);
                  const pB = DEMO_PERSONAS.find((p) => p.email === j.personaB);
                  return (
                    <button
                      key={j.id}
                      onClick={() => setShowSwitcher(true)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px',
                        background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)',
                        borderRadius: 8, cursor: 'pointer', color: 'var(--text-primary)',
                        fontSize: '0.8rem', fontWeight: 600, transition: 'var(--transition)',
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--accent-violet)'}
                      onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border-subtle)'}
                    >
                      <span style={{ color: pA?.color }}>{pA?.fullName.split(' ')[0]}</span>
                      <span style={{ color: 'var(--accent-violet)' }}>⇄</span>
                      <span style={{ color: pB?.color }}>{pB?.fullName.split(' ')[0]}</span>
                      <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>• {j.label.split('↔')[0].trim()}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Learner Cards Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: 16,
            }}>
              {LEARNER_PERSONAS.map((persona) => (
                <div
                  key={persona.email}
                  className="card"
                  style={{
                    padding: '18px',
                    borderTop: `3px solid ${persona.color}`,
                    display: 'flex', flexDirection: 'column', gap: 10,
                    cursor: 'pointer', transition: 'var(--transition)',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = `0 8px 24px rgba(0,0,0,0.3)`; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}
                  onClick={() => setShowSwitcher(true)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
                      background: persona.color + '33', border: `2px solid ${persona.color}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 700, fontSize: '0.9rem', color: persona.color,
                    }}>
                      {persona.fullName.split(' ').slice(0, 2).map((n) => n[0]).join('')}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{persona.fullName}</div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 3 }}>
                        <MapPin size={10} />{persona.location}
                      </div>
                    </div>
                    <span style={{
                      fontSize: '0.65rem', fontWeight: 700, padding: '1px 5px', borderRadius: 4,
                      background: persona.experienceLevel === 'Expert' ? 'var(--accent-violet-soft)' : persona.experienceLevel === 'Advanced' ? 'var(--accent-blue-soft)' : 'var(--success-soft)',
                      color: persona.experienceLevel === 'Expert' ? 'var(--accent-violet)' : persona.experienceLevel === 'Advanced' ? 'var(--accent-blue)' : 'var(--success)',
                    }}>{persona.experienceLevel}</span>
                  </div>

                  <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {persona.bio}
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.68rem', color: 'var(--accent-violet)', fontWeight: 700, minWidth: 42 }}>Teaches</span>
                      {persona.skillsToTeach.slice(0, 2).map((s) => (
                        <span key={s} style={{ padding: '2px 7px', borderRadius: 5, fontSize: '0.68rem', fontWeight: 600, background: 'var(--accent-violet-soft)', color: 'var(--accent-violet)', border: '1px solid rgba(124,58,237,0.25)' }}>{s}</span>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.68rem', color: 'var(--accent-blue)', fontWeight: 700, minWidth: 42 }}>Learns</span>
                      {persona.skillsToLearn.slice(0, 2).map((s) => (
                        <span key={s} style={{ padding: '2px 7px', borderRadius: 5, fontSize: '0.68rem', fontWeight: 600, background: 'var(--accent-blue-soft)', color: 'var(--accent-blue)', border: '1px solid rgba(59,130,246,0.25)' }}>{s}</span>
                      ))}
                    </div>
                  </div>

                  {persona.journeyPartner && (
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', background: 'var(--bg-elevated)', padding: '5px 8px', borderRadius: 6 }}>
                      🔄 {persona.journeyLabel}
                    </div>
                  )}

                  <button
                    onClick={(e) => { e.stopPropagation(); setShowSwitcher(true); }}
                    style={{
                      padding: '7px', background: 'var(--accent-violet-soft)', color: 'var(--accent-violet)',
                      border: '1px solid rgba(124,58,237,0.3)', borderRadius: 7,
                      fontWeight: 600, fontSize: '0.78rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
                    }}
                  >
                    <Theater size={13} /> Try This Persona
                  </button>
                </div>
              ))}
            </div>

            {/* Admin Card */}
            {ADMIN_PERSONA && (
              <div style={{ marginTop: 24 }}>
                <h3 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 12 }}>Platform Administration</h3>
                <div
                  className="card"
                  style={{
                    padding: '16px 20px', borderLeft: `4px solid ${ADMIN_PERSONA.color}`,
                    display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', cursor: 'pointer',
                  }}
                  onClick={() => setShowSwitcher(true)}
                >
                  <div style={{ width: 40, height: 40, borderRadius: '50%', background: ADMIN_PERSONA.color + '22', border: `2px solid ${ADMIN_PERSONA.color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: ADMIN_PERSONA.color }}>
                    AD
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                      <span style={{ fontWeight: 700 }}>{ADMIN_PERSONA.fullName}</span>
                      <span style={{ fontSize: '0.68rem', padding: '1px 6px', borderRadius: 4, background: 'var(--danger-soft)', color: 'var(--danger)', fontWeight: 700, border: '1px solid rgba(239,68,68,0.3)' }}>ADMIN</span>
                      <span style={{ fontSize: '0.68rem', padding: '1px 6px', borderRadius: 4, background: 'var(--accent-violet-soft)', color: 'var(--accent-violet)', fontWeight: 700 }}>DEMO</span>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{ADMIN_PERSONA.bio}</div>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); setShowSwitcher(true); }}
                    style={{ padding: '7px 14px', background: 'var(--danger-soft)', color: 'var(--danger)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 7, fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer' }}
                  >
                    <ShieldCheck size={13} style={{ display: 'inline', marginRight: 4 }} />Open Admin Console
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer style={{ padding: '36px 0', color: 'var(--text-secondary)', fontSize: '0.86rem' }}>
        <div
          className="container"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="brand-mark" style={{ width: 28, height: 28, fontSize: '0.8rem' }}>
              S
            </div>
            <span>SkillSwap — Web Development 3 Capstone Project</span>
          </div>
          <div style={{ display: 'flex', gap: 18 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <ShieldCheck size={15} /> Role-Based Security
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <CalendarCheck size={15} /> Real-Time & MongoDB Backed
            </span>
          </div>
        </div>
      </footer>
    </div>

    {showSwitcher && <DemoPersonaSwitcher onClose={() => setShowSwitcher(false)} />}
    </>
  );
};
