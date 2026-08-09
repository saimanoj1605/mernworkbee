import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/layout/Layout';
import { ProtectedRoute, PublicOnly } from './components/layout/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentOnboarding from './pages/student/StudentOnboarding';
import StudentDashboard from './pages/student/StudentDashboard';
import StudentProfile from './pages/student/StudentProfile';
import StudentGigs from './pages/student/StudentGigs';
import StudentGigDetails from './pages/student/StudentGigDetails';
import StudentApplications from './pages/student/StudentApplications';
import StudentEarnings from './pages/student/StudentEarnings';
import BusinessOnboarding from './pages/business/BusinessOnboarding';
import BusinessDashboard from './pages/business/BusinessDashboard';
import BusinessProfile from './pages/business/BusinessProfile';
import CreateGig from './pages/business/CreateGig';
import BusinessGigs from './pages/business/BusinessGigs';
import BusinessGigDetails from './pages/business/BusinessGigDetails';
import BusinessCandidates from './pages/business/BusinessCandidates';

const App = () => (
  <AuthProvider>
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/login"
            element={
              <PublicOnly>
                <Login />
              </PublicOnly>
            }
          />
          <Route
            path="/register"
            element={
              <PublicOnly>
                <Register />
              </PublicOnly>
            }
          />

          <Route
            path="/student/onboarding"
            element={
              <ProtectedRoute role="student">
                <StudentOnboarding />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute role="student">
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/profile"
            element={
              <ProtectedRoute role="student">
                <StudentProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/gigs"
            element={
              <ProtectedRoute role="student">
                <StudentGigs />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/gigs/:id"
            element={
              <ProtectedRoute role="student">
                <StudentGigDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/applications"
            element={
              <ProtectedRoute role="student">
                <StudentApplications />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/earnings"
            element={
              <ProtectedRoute role="student">
                <StudentEarnings />
              </ProtectedRoute>
            }
          />

          <Route
            path="/business/onboarding"
            element={
              <ProtectedRoute role="business">
                <BusinessOnboarding />
              </ProtectedRoute>
            }
          />
          <Route
            path="/business/dashboard"
            element={
              <ProtectedRoute role="business">
                <BusinessDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/business/profile"
            element={
              <ProtectedRoute role="business">
                <BusinessProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/business/create-gig"
            element={
              <ProtectedRoute role="business">
                <CreateGig />
              </ProtectedRoute>
            }
          />
          <Route
            path="/business/gigs"
            element={
              <ProtectedRoute role="business">
                <BusinessGigs />
              </ProtectedRoute>
            }
          />
          <Route
            path="/business/gigs/:id"
            element={
              <ProtectedRoute role="business">
                <BusinessGigDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="/business/candidates"
            element={
              <ProtectedRoute role="business">
                <BusinessCandidates />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  </AuthProvider>
);

export default App;
