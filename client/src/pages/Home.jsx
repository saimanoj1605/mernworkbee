import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { user } = useAuth();
  const dash =
    user?.role === 'business'
      ? '/business/dashboard'
      : user?.role === 'student'
        ? '/student/dashboard'
        : null;

  return (
    <section className="home-hero">
      <div className="hero-copy reveal">
        <p className="brand-signal">WorkBee</p>
        <h1>Campus talent. Local work. Real opportunity.</h1>
        <p className="hero-sub">
          A simple marketplace where students find nearby gigs and businesses hire reliable help —
          fast, fair, and local.
        </p>
        <div className="btn-row">
          {dash ? (
            <Link className="btn btn-primary" to={dash}>
              Open Dashboard
            </Link>
          ) : (
            <>
              <Link className="btn btn-primary" to="/register">
                Create Account
              </Link>
              <Link className="btn btn-secondary" to="/login">
                Sign In
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="hero-visual reveal" aria-hidden="true">
        <div className="hero-panel">
          <div className="hero-glow" />
          <div className="hero-card-stack">
            <div className="float-card">
              <span>Event Helper</span>
              <strong>₹800</strong>
            </div>
            <div className="float-card delay">
              <span>Accepted</span>
              <strong>Tomorrow · AM</strong>
            </div>
            <div className="float-card delay-2">
              <span>Student match</span>
              <strong>Hyderabad</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Home;
