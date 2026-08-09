import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../../services/dashboardService';
import { EmptyState, ErrorState, LoadingState, StatCard } from '../../components/common/UI';

const StudentEarnings = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await dashboardService.earnings();
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <LoadingState label="Calculating earnings…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <section className="page-stack">
      <header className="page-header reveal">
        <div>
          <p className="eyebrow">Earnings</p>
          <h1>Your completed work</h1>
          <p>Totals are calculated from completed gigs — no payment gateway required.</p>
        </div>
      </header>

      <div className="stats-grid">
        <StatCard label="Completed jobs" value={data?.completedJobs ?? 0} />
        <StatCard label="Total earnings" value={`₹${data?.totalEarnings ?? 0}`} />
      </div>

      {!data?.jobs?.length ? (
        <EmptyState
          title="No completed jobs yet."
          description="Once a business marks your assigned gig complete, earnings appear here."
          action={
            <Link className="btn btn-secondary" to="/student/applications">
              View applications
            </Link>
          }
        />
      ) : (
        <div className="list-stack">
          {data.jobs.map((job) => (
            <article key={job.applicationId} className="list-card reveal">
              <div className="list-card-top">
                <div>
                  <h3>{job.title}</h3>
                  <p className="muted">
                    {job.businessName} · {job.city || job.location}
                  </p>
                </div>
                <strong className="earn-amount">₹{job.salary}</strong>
              </div>
              <p className="tiny">
                Completed {new Date(job.completedAt).toLocaleDateString()}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default StudentEarnings;
