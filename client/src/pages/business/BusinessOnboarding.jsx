import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { profileService } from '../../services/profileService';

const BusinessOnboarding = () => {
  const { user, markProfileComplete } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    businessName: user?.name || '',
    businessType: '',
    description: '',
    phone: '',
    address: '',
    city: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await profileService.saveBusiness(form);
      markProfileComplete();
      navigate('/business/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="onboard-panel reveal">
      <div className="auth-intro">
        <p className="eyebrow">Business onboarding</p>
        <h1>Introduce your business</h1>
        <p>Students will see this when they browse your gigs.</p>
      </div>

      <form className="form-surface wide" onSubmit={handleSubmit}>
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
              placeholder="Cafe, Events, Retail…"
              required
            />
          </label>
          <label className="full">
            Description
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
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
        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? 'Saving…' : 'Continue to Dashboard'}
        </button>
      </form>
    </section>
  );
};

export default BusinessOnboarding;
