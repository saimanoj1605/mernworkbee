import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { gigService } from '../../services/gigService';
import { ErrorState, LoadingState, StatusBadge } from '../../components/common/UI';

const StudentGigDetails = () => {
  const { id } = useParams();
  const [gig, setGig] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await gigService.getById(id);
      setGig(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleApply = async (e) => {
    e.preventDefault();
    setApplying(true);
    setMessage('');
    setError('');
    try {
      const application = await gigService.apply(id, { coverLetter });
      setGig((prev) => ({ ...prev, myApplication: application }));
      setMessage('Application submitted successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <LoadingState label="Loading gig…" />;
  if (error && !gig) return <ErrorState message={error} onRetry={load} />;
  if (!gig) return null;

  const businessName =
    gig.businessProfile?.businessName || gig.business?.name || 'Business';
  const alreadyApplied = Boolean(gig.myApplication);

  return (
    <section className="page-stack">
      <Link className="back-link" to="/student/gigs">
        ← Back to gigs
      </Link>

      <article className="detail-panel reveal">
        <div className="detail-head">
          <div>
            <p className="eyebrow">{businessName}</p>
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

        <div className="chip-row">
          {(gig.requiredSkills || []).map((skill) => (
            <span key={skill} className="chip">
              {skill}
            </span>
          ))}
        </div>
        <div className="chip-row">
          {(gig.availability || []).map((slot) => (
            <span key={slot} className="chip soft">
              {slot}
            </span>
          ))}
        </div>

        {alreadyApplied ? (
          <div className="apply-status">
            <p>You already applied to this gig.</p>
            <StatusBadge status={gig.myApplication.status} />
          </div>
        ) : gig.status === 'open' ? (
          <form className="form-surface nested" onSubmit={handleApply}>
            <label>
              Cover letter (optional)
              <textarea
                rows={4}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Why you're a good fit…"
              />
            </label>
            {error ? <p className="form-error">{error}</p> : null}
            {message ? <p className="form-success">{message}</p> : null}
            <button className="btn btn-primary" type="submit" disabled={applying}>
              {applying ? 'Applying…' : 'Apply for this gig'}
            </button>
          </form>
        ) : (
          <p className="muted">This gig is no longer open for applications.</p>
        )}
      </article>
    </section>
  );
};

export default StudentGigDetails;
