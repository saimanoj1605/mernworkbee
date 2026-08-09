import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LoadingState } from '../common/UI';

export const ProtectedRoute = ({ children, role }) => {
  const { user, hasProfile, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingState label="Preparing your workspace…" />;

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (role && user.role !== role) {
    return (
      <Navigate
        to={user.role === 'business' ? '/business/dashboard' : '/student/dashboard'}
        replace
      />
    );
  }

  const onboardingPaths = ['/student/onboarding', '/business/onboarding'];
  const isOnboarding = onboardingPaths.includes(location.pathname);

  if (hasProfile === false && !isOnboarding) {
    return (
      <Navigate
        to={user.role === 'business' ? '/business/onboarding' : '/student/onboarding'}
        replace
      />
    );
  }

  if (hasProfile === true && isOnboarding) {
    return (
      <Navigate
        to={user.role === 'business' ? '/business/dashboard' : '/student/dashboard'}
        replace
      />
    );
  }

  return children;
};

export const PublicOnly = ({ children }) => {
  const { user, hasProfile, loading } = useAuth();

  if (loading) return <LoadingState />;

  if (user) {
    if (hasProfile === false) {
      return (
        <Navigate
          to={user.role === 'business' ? '/business/onboarding' : '/student/onboarding'}
          replace
        />
      );
    }
    return (
      <Navigate
        to={user.role === 'business' ? '/business/dashboard' : '/student/dashboard'}
        replace
      />
    );
  }

  return children;
};
