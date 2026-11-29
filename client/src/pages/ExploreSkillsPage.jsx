import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Plus, Star, Compass } from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Avatar,
  Badge,
  EmptyState,
  ErrorBanner,
  LoadingState,
  PageHeader,
} from '../components/UI';
import { SkillFormModal } from '../components/Modals';

export const ExploreSkillsPage = () => {
  const { isAuthenticated, isAdmin } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [skills, setSkills] = useState([]);
  const [categories, setCategories] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [experience, setExperience] = useState(searchParams.get('experience') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data.data.categories || []))
      .catch(() => {});
  }, []);

  const fetchSkills = async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 9, sort };
      if (search.trim()) params.search = search.trim();
      if (category) params.category = category;
      if (experience) params.experience = experience;

      const res = await api.get('/skills', { params });
      setSkills(res.data.data.skills || []);
      setMeta(res.data.meta || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, experience, sort, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setSearchParams({
      ...(search ? { search } : {}),
      ...(category ? { category } : {}),
      ...(experience ? { experience } : {}),
      sort,
    });
    fetchSkills();
  };

  return (
    <div className={!isAuthenticated ? 'container' : ''} style={!isAuthenticated ? { padding: '36px 24px' } : {}}>
      <PageHeader
        title="Explore Skill Marketplace"
        subtitle="Search peer-taught skills by title, category, experience level, or username."
        actions={
          isAuthenticated && !isAdmin ? (
            <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
              <Plus size={16} /> Offer a Skill
            </button>
          ) : !isAuthenticated ? (
            <Link to="/login" className="btn btn-primary">
              Sign in to Exchange
            </Link>
          ) : null
        }
      />

      {/* Filter Bar */}
      <form onSubmit={handleSearchSubmit} className="card" style={{ marginBottom: 22 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 12,
            alignItems: 'end',
          }}
        >
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Search Title or Username</label>
            <div style={{ position: 'relative' }}>
              <input
                className="input"
                placeholder="React, Figma, @aarav_js..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Category</label>
            <select
              className="select"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Experience</label>
            <select
              className="select"
              value={experience}
              onChange={(e) => {
                setExperience(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Any Level</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Expert">Expert</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Sort By</label>
            <select className="select" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="newest">Newest</option>
              <option value="popular">Most Viewed</option>
              <option value="title">Title (A–Z)</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary">
            <Search size={16} /> Search
          </button>
        </div>
      </form>

      <ErrorBanner message={error} onRetry={fetchSkills} />

      {loading ? (
        <LoadingState label="Searching marketplace skills..." />
      ) : skills.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No matching skills found"
          description="Try clearing filters or searching for a broader skill keyword."
          action={
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setSearch('');
                setCategory('');
                setExperience('');
                setPage(1);
              }}
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <>
          <div className="grid-3">
            {skills.map((skill) => (
              <Link key={skill._id} to={`/skills/${skill._id}`} className="card card-hover" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 10 }}>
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
                      marginBottom: 12,
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {skill.description}
                  </p>
                  {skill.desiredExchangeSkills?.length > 0 && (
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 12 }}>
                      Wants in return: <strong style={{ color: 'var(--text-secondary)' }}>{skill.desiredExchangeSkills.join(', ')}</strong>
                    </div>
                  )}
                </div>

                <div
                  style={{
                    paddingTop: 12,
                    borderTop: '1px solid var(--border-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Avatar src={skill.owner?.avatar?.url} name={skill.owner?.fullName} size={30} />
                    <div>
                      <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                        {skill.owner?.fullName}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        @{skill.owner?.username}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.8rem', color: 'var(--warning)' }}>
                    <Star size={14} fill="currentColor" />
                    <span>{skill.owner?.ratingAverage ? skill.owner.ratingAverage.toFixed(1) : 'New'}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Pagination */}
          {meta.totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 26 }}>
              <button
                className="btn btn-secondary btn-sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </button>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Page {meta.page} of {meta.totalPages} ({meta.total} skills)
              </span>
              <button
                className="btn btn-secondary btn-sm"
                disabled={page >= meta.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      <SkillFormModal open={modalOpen} onClose={() => setModalOpen(false)} onSaved={fetchSkills} />
    </div>
  );
};
