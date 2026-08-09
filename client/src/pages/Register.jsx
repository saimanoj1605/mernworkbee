import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    try {
      const { user } = await register(form);
      navigate(user.role === 'business' ? '/business/onboarding' : '/student/onboarding');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-panel reveal">
      <div className="auth-intro">
        <p className="eyebrow">Join WorkBee</p>
        <h1>Create your account</h1>
        <p>Choose your role and start connecting in minutes.</p>
      </div>

      <form className="form-surface" onSubmit={handleSubmit}>
        <label>
          Full name
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Your name"
            required
          />
        </label>
        <label>
          Email
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@email.com"
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="At least 6 characters"
            required
            minLength={6}
          />
        </label>

        <fieldset className="role-picker">
          <legend>I am a</legend>
          <label className={`role-option ${form.role === 'student' ? 'active' : ''}`}>
            <input
              type="radio"
              name="role"
              value="student"
              checked={form.role === 'student'}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            />
            <span>
              <strong>Student</strong>
              <small>Find local gigs & earn</small>
            </span>
          </label>
          <label className={`role-option ${form.role === 'business' ? 'active' : ''}`}>
            <input
              type="radio"
              name="role"
              value="business"
              checked={form.role === 'business'}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            />
            <span>
              <strong>Business</strong>
              <small>Post gigs & hire help</small>
            </span>
          </label>
        </fieldset>

        {error ? <p className="form-error">{error}</p> : null}
        <button className="btn btn-primary" disabled={loading} type="submit">
          {loading ? 'Creating…' : 'Create Account'}
        </button>
      </form>
      <p className="auth-foot">
        Already registered? <Link to="/login">Login</Link>
      </p>
    </section>
  );
};

export default Register;
