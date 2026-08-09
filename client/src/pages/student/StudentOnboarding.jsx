import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { profileService } from '../../services/profileService';

const AVAILABILITY = ['Morning', 'Afternoon', 'Evening'];

const StudentOnboarding = () => {
  const { user, markProfileComplete } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: '',
    city: '',
    college: '',
    education: '',
    skills: '',
    availability: [],
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const toggleAvailability = (slot) => {
    setForm((prev) => ({
      ...prev,
      availability: prev.availability.includes(slot)
        ? prev.availability.filter((s) => s !== slot)
        : [...prev.availability, slot],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!form.availability.length) {
        throw new Error('Select at least one availability slot');
      }
      await profileService.saveStudent({
        ...form,
        skills: form.skills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      markProfileComplete();
      navigate('/student/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="onboard-panel reveal">
      <div className="auth-intro">
        <p className="eyebrow">Student onboarding</p>
        <h1>Set up your profile</h1>
        <p>Tell businesses who you are and when you can work.</p>
      </div>

      <form className="form-surface wide" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label>
            Name
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </label>
          <label>
            Phone
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              required
            />
          </label>
          <label>
            City
            <input
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              required
            />
          </label>
          <label>
            College
            <input
              value={form.college}
              onChange={(e) => setForm({ ...form, college: e.target.value })}
              required
            />
          </label>
          <label className="full">
            Education
            <input
              value={form.education}
              onChange={(e) => setForm({ ...form, education: e.target.value })}
              placeholder="e.g. B.Tech CSE"
              required
            />
          </label>
          <label className="full">
            Skills (comma separated)
            <input
              value={form.skills}
              onChange={(e) => setForm({ ...form, skills: e.target.value })}
              placeholder="Communication, MS Office"
              required
            />
          </label>
        </div>

        <fieldset className="chip-fieldset">
          <legend>Availability</legend>
          <div className="chip-row selectable">
            {AVAILABILITY.map((slot) => (
              <button
                key={slot}
                type="button"
                className={`chip ${form.availability.includes(slot) ? 'selected' : ''}`}
                onClick={() => toggleAvailability(slot)}
              >
                {slot}
              </button>
            ))}
          </div>
        </fieldset>

        {error ? <p className="form-error">{error}</p> : null}
        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? 'Saving…' : 'Continue to Dashboard'}
        </button>
      </form>
    </section>
  );
};

export default StudentOnboarding;
