import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { profileService } from '../../services/profileService';
import { ErrorState, LoadingState } from '../../components/common/UI';

const AVAILABILITY = ['Morning', 'Afternoon', 'Evening'];

const StudentProfile = () => {
  const { markProfileComplete } = useAuth();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    city: '',
    college: '',
    education: '',
    skills: '',
    availability: [],
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const profile = await profileService.getStudent();
      if (profile) {
        setForm({
          name: profile.name || '',
          phone: profile.phone || '',
          city: profile.city || '',
          college: profile.college || '',
          education: profile.education || '',
          skills: (profile.skills || []).join(', '),
          availability: profile.availability || [],
        });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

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
    setSaving(true);
    setMessage('');
    setError('');
    try {
      await profileService.saveStudent({
        ...form,
        skills: form.skills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      markProfileComplete();
      setMessage('Profile updated successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState label="Loading profile…" />;
  if (error && !form.name) return <ErrorState message={error} onRetry={load} />;

  return (
    <section className="page-stack">
      <header className="page-header reveal">
        <div>
          <p className="eyebrow">Student profile</p>
          <h1>Your details</h1>
          <p>Keep your skills and availability up to date.</p>
        </div>
      </header>

      <form className="form-surface wide reveal" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label>
            Name
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </label>
          <label>
            Phone
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
          </label>
          <label>
            City
            <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
          </label>
          <label>
            College
            <input value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} required />
          </label>
          <label className="full">
            Education
            <input value={form.education} onChange={(e) => setForm({ ...form, education: e.target.value })} required />
          </label>
          <label className="full">
            Skills
            <input
              value={form.skills}
              onChange={(e) => setForm({ ...form, skills: e.target.value })}
              placeholder="Comma separated"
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
        {message ? <p className="form-success">{message}</p> : null}
        <button className="btn btn-primary" type="submit" disabled={saving}>
          {saving ? 'Saving…' : 'Save Profile'}
        </button>
      </form>
    </section>
  );
};

export default StudentProfile;
