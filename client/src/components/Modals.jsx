import { useEffect, useState } from 'react';
import api, { extractErrorMessage } from '../services/api';
import { ErrorBanner, Modal } from './UI';
import { useAuth } from '../context/AuthContext';

export const SkillFormModal = ({ open, onClose, onSaved, initialSkill = null }) => {
  const [categories, setCategories] = useState([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('Intermediate');
  const [teachingMode, setTeachingMode] = useState('Online');
  const [availability, setAvailability] = useState('Weekends & Evenings');
  const [desiredSkillsText, setDesiredSkillsText] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    api
      .get('/categories')
      .then((res) => {
        const list = res.data.data.categories || [];
        setCategories(list);
        if (!initialSkill && list.length > 0 && !category) {
          setCategory(list[0]._id);
        }
      })
      .catch(() => {});
  }, [open, initialSkill, category]);

  useEffect(() => {
    if (initialSkill) {
      setTitle(initialSkill.title || '');
      setCategory(initialSkill.category?._id || initialSkill.category || '');
      setDescription(initialSkill.description || '');
      setExperienceLevel(initialSkill.experienceLevel || 'Intermediate');
      setTeachingMode(initialSkill.teachingMode || 'Online');
      setAvailability(initialSkill.availability || '');
      setDesiredSkillsText((initialSkill.desiredExchangeSkills || []).join(', '));
      setTagsText((initialSkill.tags || []).join(', '));
    } else {
      setTitle('');
      setDescription('');
      setDesiredSkillsText('');
      setTagsText('');
    }
    setError('');
  }, [initialSkill, open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const payload = {
        title,
        category,
        description,
        experienceLevel,
        teachingMode,
        availability,
        desiredExchangeSkills: desiredSkillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        tags: tagsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (initialSkill) {
        await api.put(`/skills/${initialSkill._id}`, payload);
      } else {
        await api.post('/skills', payload);
      }
      onSaved?.();
      onClose();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={initialSkill ? 'Edit Skill Listing' : 'Create Skill Listing'}>
      <ErrorBanner message={error} />
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Skill Title</label>
          <input
            className="input"
            required
            placeholder="e.g., Modern React & State Architecture"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Category</label>
            <select
              className="select"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Experience Level</label>
            <select
              className="select"
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Expert">Expert</option>
            </select>
          </div>
        </div>

        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Teaching Mode</label>
            <select
              className="select"
              value={teachingMode}
              onChange={(e) => setTeachingMode(e.target.value)}
            >
              <option value="Online">Online</option>
              <option value="Offline">Offline</option>
              <option value="Both">Both</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Availability</label>
            <input
              className="input"
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              placeholder="e.g., Tue/Sat Evenings"
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Description (min 15 characters)</label>
          <textarea
            className="textarea"
            required
            minLength={15}
            placeholder="Describe what learners will master in sessions with you..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Desired Skills in Exchange (comma separated)</label>
          <input
            className="input"
            placeholder="e.g., UI/UX Design, Figma, Public Speaking"
            value={desiredSkillsText}
            onChange={(e) => setDesiredSkillsText(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Tags (comma separated)</label>
          <input
            className="input"
            placeholder="e.g., react, frontend, hooks"
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving...' : initialSkill ? 'Save Changes' : 'Publish Skill'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export const SendExchangeModal = ({
  open,
  onClose,
  receiver,
  defaultRequestedSkill = '',
  defaultRequestedSkillId = null,
  onSuccess,
}) => {
  const { user } = useAuth();
  const [requestedSkillTitle, setRequestedSkillTitle] = useState(defaultRequestedSkill);
  const [offeredSkillTitle, setOfferedSkillTitle] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setRequestedSkillTitle(
      defaultRequestedSkill || receiver?.skillsToTeach?.[0]?.name || ''
    );
    setOfferedSkillTitle(user?.skillsToTeach?.[0]?.name || '');
    setMessage('');
    setError('');
  }, [open, defaultRequestedSkill, receiver, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await api.post('/requests', {
        receiverId: receiver._id,
        requestedSkillId: defaultRequestedSkillId,
        requestedSkillTitle,
        offeredSkillTitle,
        message,
      });
      onSuccess?.();
      onClose();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={`Propose Skill Exchange with ${receiver?.fullName || ''}`}>
      <ErrorBanner message={error} />
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Skill You Want to Learn</label>
          <input
            className="input"
            required
            value={requestedSkillTitle}
            onChange={(e) => setRequestedSkillTitle(e.target.value)}
            placeholder="e.g., UI/UX Design"
          />
        </div>
        <div className="form-group">
          <label className="form-label">Skill You Offer in Exchange</label>
          <input
            className="input"
            required
            value={offeredSkillTitle}
            onChange={(e) => setOfferedSkillTitle(e.target.value)}
            placeholder="e.g., JavaScript"
          />
          {user?.skillsToTeach?.length > 0 && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
              {user.skillsToTeach.map((s) => (
                <button
                  type="button"
                  key={s.name}
                  className="btn btn-sm btn-ghost"
                  style={{ border: '1px solid var(--border-subtle)' }}
                  onClick={() => setOfferedSkillTitle(s.name)}
                >
                  Use {s.name}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="form-group">
          <label className="form-label">Personalized Message</label>
          <textarea
            className="textarea"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Introduce yourself and suggest how you would like to structure your swap..."
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Sending...' : 'Send Exchange Request'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export const ReportModal = ({ open, onClose, targetType, targetId, targetLabel = '' }) => {
  const [reason, setReason] = useState('Spam or misleading');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    setError('');
    setDone(false);
    setDescription('');
  }, [open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await api.post('/reports', { targetType, targetId, reason, description });
      setDone(true);
      setTimeout(() => onClose(), 1000);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={`Report ${targetType}${targetLabel ? `: ${targetLabel}` : ''}`}>
      <ErrorBanner message={error} />
      {done ? (
        <p style={{ color: 'var(--success)' }}>Report submitted to platform moderators.</p>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Reason</label>
            <select className="select" value={reason} onChange={(e) => setReason(e.target.value)}>
              <option value="Spam or misleading">Spam or misleading</option>
              <option value="Harassment or inappropriate behavior">Harassment or inappropriate behavior</option>
              <option value="Fake skill listing">Fake skill listing</option>
              <option value="No-show or bad faith exchange">No-show or bad faith exchange</option>
              <option value="Inappropriate review">Inappropriate review</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Details (min 10 characters)</label>
            <textarea
              className="textarea"
              required
              minLength={10}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain what happened..."
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-danger" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Report'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};
