import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../../services/dashboardService';
import { EmptyState, ErrorState, LoadingState, StatCard } from '../../components/common/UI';

const BusinessDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await dashboardService.business();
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
    return <EmptyState title="Dashboard" description="No stats yet." />;
  }

  return (
    <section className="page-stack">
      <header className="page-header reveal">
        <div>
          <p className="eyebrow">Business dashboard</p>
          <h1>{stats.welcomeName}</h1>
          <p>Monitor gigs, applications, and hiring progress.</p>
        </div>
        <Link className="btn btn-primary" to="/business/create-gig">
          Create Gig
        </Link>
      </header>

      <div className="stats-grid">
        <StatCard label="Total gigs" value={stats.totalGigs} />
        <StatCard label="Open" value={stats.openGigs} />
        <StatCard label="Assigned" value={stats.assignedGigs} />
        <StatCard label="Completed" value={stats.completedGigs} />
        <StatCard label="Applications" value={stats.totalApplications} />
        <StatCard label="Accepted candidates" value={stats.acceptedCandidates} />
        <StatCard label="Pending reviews" value={stats.pendingApplications} />
      </div>
    </section>
  );
};

export default BusinessDashboard;
