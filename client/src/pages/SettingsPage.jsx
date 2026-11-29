import { useState } from 'react';
import { Plus, Save, Trash2, Upload } from 'lucide-react';
import api, { extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Avatar, ErrorBanner, PageHeader, SuccessBanner } from '../components/UI';

const ALL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const ALL_SLOTS = ['Morning', 'Afternoon', 'Evening', 'Night'];

export const SettingsPage = () => {
  const { user, updateUserLocal } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [location, setLocation] = useState(user?.location || '');
  const [education, setEducation] = useState(user?.education || '');
  const [experienceLevel, setExperienceLevel] = useState(user?.experienceLevel || 'Intermediate');
  const [preferredMode, setPreferredMode] = useState(user?.preferredMode || 'Online');
  const [portfolioUrl, setPortfolioUrl] = useState(user?.portfolioUrl || '');
  const [githubUrl, setGithubUrl] = useState(user?.githubUrl || '');

  const [days, setDays] = useState(user?.availability?.days || ['Saturday', 'Sunday']);
  const [timeSlots, setTimeSlots] = useState(user?.availability?.timeSlots || ['Evening']);

  const [skillsToTeach, setSkillsToTeach] = useState(user?.skillsToTeach || []);
  const [skillsToLearn, setSkillsToLearn] = useState(user?.skillsToLearn || []);
  const [teachInput, setTeachInput] = useState('');
  const [teachLevel, setTeachLevel] = useState('Intermediate');
  const [learnInput, setLearnInput] = useState('');
  const [learnLevel, setLearnLevel] = useState('Beginner');

  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const toggleItem = (list, setList, value) => {
    setList(list.includes(value) ? list.filter((i) => i !== value) : [...list, value]);
  };

  const addTeachSkill = () => {
    const clean = teachInput.trim();
    if (!clean) return;
    if (!skillsToTeach.some((s) => s.name.toLowerCase() === clean.toLowerCase())) {
      setSkillsToTeach([...skillsToTeach, { name: clean, level: teachLevel }]);
    }
    setTeachInput('');
  };

  const addLearnSkill = () => {
    const clean = learnInput.trim();
    if (!clean) return;
    if (!skillsToLearn.some((s) => s.name.toLowerCase() === clean.toLowerCase())) {
      setSkillsToLearn([...skillsToLearn, { name: clean, level: learnLevel }]);
    }
    setLearnInput('');
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const res = await api.put('/users/profile', {
        fullName,
        bio,
        location,
        education,
        experienceLevel,
        preferredMode,
        portfolioUrl,
        githubUrl,
        availability: { days, timeSlots, timezone: 'UTC' },
        skillsToTeach,
        skillsToLearn,
      });
      updateUserLocal(res.data.data.user);
      setSuccess('Profile & skill preferences saved!');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('avatar', file);
    setError('');
    setSuccess('');
    try {
      const res = await api.post('/users/profile/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      updateUserLocal(res.data.data.user);
      setSuccess('Profile picture updated!');
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.put('/auth/password', passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      setSuccess('Password changed successfully.');
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div>
      <PageHeader
        title="Account & Profile Settings"
        subtitle="Configure your profile, skills to teach & learn, availability, and security settings."
      />

      <ErrorBanner message={error} />
      <SuccessBanner message={success} />

      <div className="card" style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
        <Avatar src={user?.avatar?.url} name={user?.fullName} size={68} />
        <div>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>Profile Picture</div>
          <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
            <Upload size={14} /> Upload Avatar (Max 2MB)
            <input type="file" accept="image/*" hidden onChange={handleAvatarUpload} />
          </label>
        </div>
      </div>

      <form onSubmit={handleSaveProfile} className="card" style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 16 }}>
          Profile Information & Skill Preferences
        </h2>

        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="input" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Location (Optional)</label>
            <input className="input" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City, Country" />
          </div>
        </div>

        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Educational Background</label>
            <input className="input" value={education} onChange={(e) => setEducation(e.target.value)} placeholder="B.S. Computer Science" />
          </div>
          <div className="form-group">
            <label className="form-label">Experience Level & Mode</label>
            <div className="grid-2">
              <select className="select" value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value)}>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Expert">Expert</option>
              </select>
              <select className="select" value={preferredMode} onChange={(e) => setPreferredMode(e.target.value)}>
                <option value="Online">Online</option>
                <option value="Offline">Offline</option>
                <option value="Both">Both</option>
              </select>
            </div>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Short Bio</label>
          <textarea className="textarea" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Share your background and what you love teaching..." />
        </div>

        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Portfolio URL</label>
            <input className="input" value={portfolioUrl} onChange={(e) => setPortfolioUrl(e.target.value)} placeholder="https://yourportfolio.dev" />
          </div>
          <div className="form-group">
            <label className="form-label">GitHub URL</label>
            <input className="input" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} placeholder="https://github.com/username" />
          </div>
        </div>

        {/* Skills to Teach */}
        <div className="grid-2" style={{ marginTop: 10 }}>
          <div className="card-elevated">
            <label className="form-label">Skills You Can Teach</label>
            <div style={{ display: 'flex', gap: 8, marginTop: 6, marginBottom: 10 }}>
              <input
                className="input"
                placeholder="e.g., JavaScript"
                value={teachInput}
                onChange={(e) => setTeachInput(e.target.value)}
              />
              <select className="select" style={{ maxWidth: 135 }} value={teachLevel} onChange={(e) => setTeachLevel(e.target.value)}>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Expert">Expert</option>
              </select>
              <button type="button" className="btn btn-secondary btn-sm" onClick={addTeachSkill}>
                <Plus size={15} />
              </button>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {skillsToTeach.map((s) => (
                <span key={s.name} className="badge badge-violet">
                  {s.name} ({s.level})
                  <button
                    type="button"
                    onClick={() => setSkillsToTeach(skillsToTeach.filter((i) => i.name !== s.name))}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', marginLeft: 4 }}
                  >
                    <Trash2 size={12} />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Skills to Learn */}
          <div className="card-elevated">
            <label className="form-label">Skills You Want to Learn</label>
            <div style={{ display: 'flex', gap: 8, marginTop: 6, marginBottom: 10 }}>
              <input
                className="input"
                placeholder="e.g., UI/UX Design"
                value={learnInput}
                onChange={(e) => setLearnInput(e.target.value)}
              />
              <select className="select" style={{ maxWidth: 135 }} value={learnLevel} onChange={(e) => setLearnLevel(e.target.value)}>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
              <button type="button" className="btn btn-secondary btn-sm" onClick={addLearnSkill}>
                <Plus size={15} />
              </button>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {skillsToLearn.map((s) => (
                <span key={s.name} className="badge badge-blue">
                  {s.name} ({s.level})
                  <button
                    type="button"
                    onClick={() => setSkillsToLearn(skillsToLearn.filter((i) => i.name !== s.name))}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', marginLeft: 4 }}
                  >
                    <Trash2 size={12} />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Availability */}
        <div style={{ marginTop: 18 }}>
          <label className="form-label">Available Days</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6, marginBottom: 12 }}>
            {ALL_DAYS.map((day) => (
              <button
                type="button"
                key={day}
                className={`btn btn-sm ${days.includes(day) ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => toggleItem(days, setDays, day)}
              >
                {day}
              </button>
            ))}
          </div>

          <label className="form-label">Preferred Time Slots</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
            {ALL_SLOTS.map((slot) => (
              <button
                type="button"
                key={slot}
                className={`btn btn-sm ${timeSlots.includes(slot) ? 'btn-blue' : 'btn-secondary'}`}
                onClick={() => toggleItem(timeSlots, setTimeSlots, slot)}
              >
                {slot}
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginTop: 22 }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={16} /> {saving ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </div>
      </form>

      {/* Change Password */}
      <form onSubmit={handlePasswordChange} className="card">
        <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 14 }}>Security — Change Password</h2>
        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Current Password</label>
            <input
              type="password"
              className="input"
              required
              value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">New Password (min 6 chars)</label>
            <input
              type="password"
              className="input"
              required
              minLength={6}
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
            />
          </div>
        </div>
        <button type="submit" className="btn btn-secondary">
          Update Password
        </button>
      </form>
    </div>
  );
};
