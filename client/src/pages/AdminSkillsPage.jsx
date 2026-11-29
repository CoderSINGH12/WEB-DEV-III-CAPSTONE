import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import {
  Badge,
  ErrorBanner,
  LoadingState,
  PageHeader,
  SuccessBanner,
} from '../components/UI';

export const AdminSkillsPage = () => {
  const [skills, setSkills] = useState([]);
  const [categories, setCategories] = useState([]);
  const [newCat, setNewCat] = useState({ name: '', description: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [skillsRes, catRes] = await Promise.all([
        api.get('/admin/skills'),
        api.get('/categories'),
      ]);
      setSkills(skillsRes.data.data.skills || []);
      setCategories(catRes.data.data.categories || []);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const toggleSkill = async (skill, field) => {
    setError('');
    try {
      await api.put(`/admin/skills/${skill._id}`, { [field]: !skill[field] });
      setSuccess(`Updated "${skill.title}".`);
      loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/categories', newCat);
      setNewCat({ name: '', description: '' });
      setSuccess('Category created successfully.');
      loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  if (loading) return <LoadingState label="Loading skill listings & categories..." />;

  return (
    <div>
      <PageHeader
        title="Skill Moderation & Categories"
        subtitle="Moderate marketplace skill listings and manage platform skill categories."
      />

      <ErrorBanner message={error} onRetry={loadData} />
      <SuccessBanner message={success} />

      {/* Manage Categories */}
      <div className="card" style={{ marginBottom: 22 }}>
        <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 12 }}>
          Platform Categories ({categories.length})
        </h2>
        <form onSubmit={handleAddCategory} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
          <input
            className="input"
            style={{ maxWidth: 220 }}
            required
            placeholder="New category name"
            value={newCat.name}
            onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
          />
          <input
            className="input"
            style={{ flex: 1, minWidth: 200 }}
            placeholder="Short description"
            value={newCat.description}
            onChange={(e) => setNewCat({ ...newCat, description: e.target.value })}
          />
          <button type="submit" className="btn btn-primary btn-sm">
            <Plus size={14} /> Add Category
          </button>
        </form>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {categories.map((c) => (
            <Badge key={c._id} variant="blue">
              {c.name} ({c.skillCount})
            </Badge>
          ))}
        </div>
      </div>

      {/* Skills Moderation Table */}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Skill Title</th>
              <th>Category</th>
              <th>Owner</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {skills.map((s) => (
              <tr key={s._id}>
                <td style={{ fontWeight: 600 }}>{s.title}</td>
                <td>
                  <Badge variant="violet">{s.categoryName}</Badge>
                </td>
                <td>
                  {s.owner?.fullName} (@{s.owner?.username})
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <Badge variant={s.isActive ? 'success' : 'danger'}>
                      {s.isActive ? 'Active' : 'Hidden'}
                    </Badge>
                    {s.isFlagged && <Badge variant="warning">Flagged</Badge>}
                  </div>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      className={`btn btn-sm ${s.isActive ? 'btn-danger' : 'btn-success'}`}
                      onClick={() => toggleSkill(s, 'isActive')}
                    >
                      {s.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={() => toggleSkill(s, 'isFlagged')}
                    >
                      {s.isFlagged ? 'Unflag' : 'Flag'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
