import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { user, hasProfile } = await login(form);
      if (!hasProfile) {
        navigate(user.role === 'business' ? '/business/onboarding' : '/student/onboarding');
      } else {
        navigate(user.role === 'business' ? '/business/dashboard' : '/student/dashboard');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-panel reveal">
      <div className="auth-intro">
        <p className="eyebrow">Welcome back</p>
        <h1>Sign in to WorkBee</h1>
        <p>Continue discovering gigs or managing your local hiring.</p>
      </div>

      <form className="form-surface" onSubmit={handleSubmit}>
        <label>
          Email
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@email.com"
            required
            autoComplete="email"
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="••••••••"
            required
            autoComplete="current-password"
          />
        </label>
        {error ? <p className="form-error">{error}</p> : null}
        <button className="btn btn-primary" disabled={loading} type="submit">
          {loading ? 'Signing in…' : 'Sign In'}
        </button>
      </form>
      <p className="auth-foot">
        Need an account? <Link to="/register">Register</Link>
      </p>
    </section>
  );
};

export default Login;
