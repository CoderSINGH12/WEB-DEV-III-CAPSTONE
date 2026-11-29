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
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Avatar, Badge } from '../components/UI';

export const LandingPage = () => {
  const { isAuthenticated, isAdmin } = useAuth();
  const [data, setData] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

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
  );
};
