import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { profileService } from '../../services/profileService';
import { ErrorState, LoadingState } from '../../components/common/UI';

const BusinessProfile = () => {
  const { markProfileComplete } = useAuth();
  const [form, setForm] = useState({
    businessName: '',
    businessType: '',
    description: '',
    phone: '',
    address: '',
    city: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const profile = await profileService.getBusiness();
      if (profile) {
        setForm({
          businessName: profile.businessName || '',
          businessType: profile.businessType || '',
          description: profile.description || '',
          phone: profile.phone || '',
          address: profile.address || '',
          city: profile.city || '',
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      await profileService.saveBusiness(form);
      markProfileComplete();
      setMessage('Business profile saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState label="Loading profile…" />;
  if (error && !form.businessName) return <ErrorState message={error} onRetry={load} />;

  return (
    <section className="page-stack">
      <header className="page-header reveal">
        <div>
          <p className="eyebrow">Business profile</p>
          <h1>Your business</h1>
          <p>Visible to students when they explore your gigs.</p>
        </div>
      </header>

      <form className="form-surface wide reveal" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label>
            Business name
            <input
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              required
            />
          </label>
          <label>
            Business type
            <input
              value={form.businessType}
              onChange={(e) => setForm({ ...form, businessType: e.target.value })}
              required
            />
          </label>
          <label className="full">
            Description
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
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
          <label className="full">
            Address
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              required
            />
          </label>
        </div>

        {error ? <p className="form-error">{error}</p> : null}
        {message ? <p className="form-success">{message}</p> : null}
        <button className="btn btn-primary" type="submit" disabled={saving}>
          {saving ? 'Saving…' : 'Save Profile'}
        </button>
      </form>
    </section>
  );
};

export default BusinessProfile;
