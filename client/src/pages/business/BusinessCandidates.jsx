import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { applicationService } from '../../services/applicationService';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  StatusBadge,
} from '../../components/common/UI';

const BusinessCandidates = () => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await applicationService.candidates();
      setCandidates(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatus = async (id, status) => {
    setMessage('');
    try {
      await applicationService.updateStatus(id, status);
      setMessage(`Application ${status}.`);
      await load();
    } catch (err) {
      setMessage(err.message);
    }
  };

  if (loading) return <LoadingState label="Loading candidates…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <section className="page-stack">
      <header className="page-header reveal">
        <div>
          <p className="eyebrow">Candidates</p>
          <h1>Applications across your gigs</h1>
          <p>Accept or reject students for open opportunities.</p>
        </div>
        <Link className="btn btn-secondary" to="/business/gigs">
          Manage gigs
        </Link>
      </header>

      {message ? <p className="form-success">{message}</p> : null}

      {candidates.length === 0 ? (
        <EmptyState
          title="No candidates yet."
          description="When students apply to your gigs, they will appear here."
          action={
            <Link className="btn btn-primary" to="/business/create-gig">
              Create a gig
            </Link>
          }
        />
      ) : (
        <div className="list-stack">
          {candidates.map((app) => (
            <article key={app._id} className="list-card reveal">
              <div className="list-card-top">
                <div>
                  <h3>{app.student?.name || 'Student'}</h3>
                  <p className="muted">
                    Gig: {app.gig?.title} · ₹{app.gig?.salary}
                  </p>
                </div>
                <StatusBadge status={app.status} />
              </div>
              <p className="muted">
                {app.studentProfile?.education || '—'} ·{' '}
                {(app.studentProfile?.skills || []).join(', ') || 'No skills'}
              </p>
              {app.coverLetter ? <p>{app.coverLetter}</p> : null}
              <p className="tiny">Applied {new Date(app.createdAt).toLocaleDateString()}</p>
              {app.status === 'pending' && app.gig?.status === 'open' ? (
                <div className="btn-row">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => handleStatus(app._id, 'accepted')}
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => handleStatus(app._id, 'rejected')}
                  >
                    Reject
                  </button>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default BusinessCandidates;
