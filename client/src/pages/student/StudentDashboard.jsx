import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../../services/dashboardService';
import { EmptyState, ErrorState, LoadingState, StatCard } from '../../components/common/UI';

const StudentDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await dashboardService.student();
      setStats(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <LoadingState label="Loading dashboard…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!stats) {
    return (
      <EmptyState
        title="Welcome"
        description="Your dashboard will appear once data is available."
      />
    );
  }

  return (
    <section className="page-stack">
      <header className="page-header reveal">
        <div>
          <p className="eyebrow">Student dashboard</p>
          <h1>Welcome, {stats.welcomeName}</h1>
          <p>Track applications, available work, and earnings in one place.</p>
        </div>
        <Link className="btn btn-primary" to="/student/gigs">
          Browse Gigs
        </Link>
      </header>

      <div className="stats-grid">
        <StatCard label="Profile" value={`${stats.profileCompletion}%`} hint="Completion" />
        <StatCard label="Available gigs" value={stats.availableGigs} />
        <StatCard label="Applications" value={stats.totalApplications} />
        <StatCard label="Pending" value={stats.pendingApplications} />
        <StatCard label="Accepted" value={stats.acceptedApplications} />
        <StatCard label="Completed jobs" value={stats.completedJobs} />
        <StatCard label="Total earnings" value={`₹${stats.totalEarnings}`} />
      </div>
    </section>
  );
};

export default StudentDashboard;
