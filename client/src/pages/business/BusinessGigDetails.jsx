import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { gigService } from '../../services/gigService';
import { applicationService } from '../../services/applicationService';
import {
  ErrorState,
  LoadingState,
  StatusBadge,
} from '../../components/common/UI';

const BusinessGigDetails = () => {
  const { id } = useParams();
  const [gig, setGig] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [gigData, apps] = await Promise.all([
        gigService.getById(id),
        gigService.getApplications(id),
      ]);
      setGig(gigData);
      setApplications(Array.isArray(apps) ? apps : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleStatus = async (applicationId, status) => {
    setMessage('');
    try {
      await applicationService.updateStatus(applicationId, status);
      setMessage(`Application ${status}.`);
      await load();
    } catch (err) {
      setMessage(err.message);
    }
  };

  const handleComplete = async () => {
    try {
      await gigService.complete(id);
      setMessage('Gig completed.');
      await load();
    } catch (err) {
      setMessage(err.message);
    }
  };

  if (loading) return <LoadingState label="Loading gig…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!gig) return null;

  return (
    <section className="page-stack">
      <Link className="back-link" to="/business/gigs">
        ← Back to gigs
      </Link>

      <article className="detail-panel reveal">
        <div className="detail-head">
          <div>
            <p className="eyebrow">Gig details</p>
            <h1>{gig.title}</h1>
          </div>
          <StatusBadge status={gig.status} />
        </div>
        <p className="detail-desc">{gig.description}</p>
        <div className="detail-grid">
          <div>
            <span>Location</span>
            <strong>{gig.location}</strong>
          </div>
          <div>
            <span>City</span>
            <strong>{gig.city}</strong>
          </div>
          <div>
            <span>Salary</span>
            <strong>₹{gig.salary}</strong>
          </div>
          <div>
            <span>Date</span>
            <strong>{new Date(gig.date).toLocaleDateString()}</strong>
          </div>
        </div>

        {gig.status === 'assigned' ? (
          <button type="button" className="btn btn-primary" onClick={handleComplete}>
            Complete Gig
          </button>
        ) : null}
      </article>

      {message ? <p className="form-success">{message}</p> : null}

      <section className="page-stack">
        <h2>Candidates</h2>
        {applications.length === 0 ? (
          <p className="muted">No applications yet for this gig.</p>
        ) : (
          <div className="list-stack">
            {applications.map((app) => (
              <article key={app._id} className="list-card">
                <div className="list-card-top">
                  <div>
                    <h3>{app.student?.name || 'Student'}</h3>
                    <p className="muted">
                      {app.studentProfile?.education || 'Education not set'} ·{' '}
                      {(app.studentProfile?.skills || []).join(', ') || 'No skills listed'}
                    </p>
                  </div>
                  <StatusBadge status={app.status} />
                </div>
                {app.coverLetter ? <p>{app.coverLetter}</p> : null}
                {app.status === 'pending' && gig.status === 'open' ? (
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
    </section>
  );
};

export default BusinessGigDetails;
