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
    <main className="home-hero">
      {/* =========================
          LEFT — HERO CONTENT
      ========================= */}
      <section className="hero-copy">
        <div className="hero-brand">
          <span className="hero-brand-mark" />
          <span>WorkBee</span>
        </div>

        <h1>
          Campus talent.
          <br />
          <span>Local opportunity.</span>
        </h1>

        <p className="hero-sub">
          A simple marketplace connecting students with local businesses
          for flexible work, real experience, and meaningful opportunities.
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

        {/* Simple value points */}
        <div className="hero-highlights">
          <div className="highlight">
            <span className="highlight-icon">01</span>

            <div>
              <strong>Discover</strong>
              <small>Find local gigs</small>
            </div>
          </div>

          <div className="highlight">
            <span className="highlight-icon">02</span>

            <div>
              <strong>Connect</strong>
              <small>Meet businesses</small>
            </div>
          </div>

          <div className="highlight">
            <span className="highlight-icon">03</span>

            <div>
              <strong>Grow</strong>
              <small>Build experience</small>
            </div>
          </div>
        </div>
      </section>

      {/* =========================
          RIGHT — WORKBEE VISUAL
      ========================= */}
      <section className="hero-visual" aria-hidden="true">
        <div className="workbee-card">

          {/* Card header */}
          <div className="card-top">
            <div className="bee-mark">
              🐝
            </div>

            <div className="card-brand">
              <span>WORKBEE</span>
              <small>LOCAL WORK • REAL PEOPLE</small>
            </div>
          </div>

          {/* Card headline */}
          <div className="card-heading">
            <span className="card-eyebrow">
              WORK • CONNECT • GROW
            </span>

            <h2>
              Find work.
              <br />
              <span>Build your future.</span>
            </h2>

            <p>
              Discover opportunities around you and connect
              with businesses that need your skills.
            </p>
          </div>

          {/* Journey */}
          <div className="workbee-journey">

            <div className="journey-item">
              <div className="journey-number">
                01
              </div>

              <div className="journey-content">
                <strong>Discover</strong>
                <span>Find opportunities near you</span>
              </div>
            </div>

            <div className="journey-line" />

            <div className="journey-item">
              <div className="journey-number">
                02
              </div>

              <div className="journey-content">
                <strong>Connect</strong>
                <span>Apply and work with confidence</span>
              </div>
            </div>

            <div className="journey-line" />

            <div className="journey-item">
              <div className="journey-number">
                03
              </div>

              <div className="journey-content">
                <strong>Grow</strong>
                <span>Build experience and trust</span>
              </div>
            </div>

          </div>

          {/* Footer */}
          <div className="card-footer">
            <span>Students</span>
            <span>•</span>
            <span>Businesses</span>
            <span>•</span>
            <span>Opportunities</span>
          </div>

        </div>
      </section>
    </main>
  );
};

export default Home;