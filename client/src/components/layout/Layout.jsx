import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <div className="ambient ambient-a" aria-hidden="true" />
      <div className="ambient ambient-b" aria-hidden="true" />

      <header className="topbar">
        <NavLink to="/" className="brand">
          <span className="brand-mark" aria-hidden="true" />
          WorkBee
        </NavLink>

        <nav className="nav-links" aria-label="Main">
          {!user ? (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/register" className="nav-cta">
                Get Started
              </NavLink>
            </>
          ) : user.role === 'student' ? (
            <>
              <NavLink to="/student/dashboard">Dashboard</NavLink>
              <NavLink to="/student/gigs">Gigs</NavLink>
              <NavLink to="/student/applications">Applications</NavLink>
              <NavLink to="/student/earnings">Earnings</NavLink>
              <NavLink to="/student/profile">Profile</NavLink>
              <button type="button" className="btn btn-ghost" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/business/dashboard">Dashboard</NavLink>
              <NavLink to="/business/gigs">Gigs</NavLink>
              <NavLink to="/business/create-gig">Create</NavLink>
              <NavLink to="/business/candidates">Candidates</NavLink>
              <NavLink to="/business/profile">Profile</NavLink>
              <button type="button" className="btn btn-ghost" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}
        </nav>
      </header>

      <main className="page-main">{children}</main>

      <footer className="site-footer">
        <p>WorkBee — hyperlocal gigs for students and local businesses.</p>
      </footer>
    </div>
  );
};

export default Layout;
