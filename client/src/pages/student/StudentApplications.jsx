import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { applicationService } from '../../services/applicationService';
import { EmptyState, ErrorState, LoadingState, StatusBadge } from '../../components/common/UI';

const StudentApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await applicationService.myApplications();
      setApplications(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <LoadingState label="Loading applications…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <section className="page-stack">
      <header className="page-header reveal">
        <div>
          <p className="eyebrow">Applications</p>
          <h1>Track your progress</h1>
          <p>See pending, accepted, rejected, and completed applications.</p>
        </div>
        <Link className="btn btn-secondary" to="/student/gigs">
          Find more gigs
        </Link>
      </header>

      {applications.length === 0 ? (
        <EmptyState
          title="You haven't applied to any gigs yet."
          description="Browse gigs and find your next opportunity."
          action={
            <Link className="btn btn-primary" to="/student/gigs">
              Browse Gigs
            </Link>
          }
        />
      ) : (
        <div className="list-stack">
          {applications.map((app) => (
            <article key={app._id} className="list-card reveal">
              <div className="list-card-top">
                <div>
                  <h3>{app.gig?.title || 'Gig'}</h3>
                  <p className="muted">
                    {app.gig?.businessProfile?.businessName ||
                      app.gig?.business?.name ||
                      'Business'}{' '}
                    · ₹{app.gig?.salary ?? '—'} · {app.gig?.city || app.gig?.location}
                  </p>
                </div>
                <StatusBadge status={app.status} />
              </div>
              <p className="tiny">
                Applied {new Date(app.createdAt).toLocaleDateString()}
              </p>
              {app.gig?._id ? (
                <Link className="text-link" to={`/student/gigs/${app.gig._id}`}>
                  View gig
                </Link>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default StudentApplications;
