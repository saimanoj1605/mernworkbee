import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { gigService } from '../../services/gigService';
import {
  ConfirmDialog,
  EmptyState,
  ErrorState,
  LoadingState,
  StatusBadge,
} from '../../components/common/UI';

const AVAILABILITY = ['Morning', 'Afternoon', 'Evening'];

const BusinessGigs = () => {
  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [editing, setEditing] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await gigService.myGigs();
      setGigs(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const startEdit = (gig) => {
    setEditing({
      _id: gig._id,
      title: gig.title,
      description: gig.description,
      location: gig.location,
      city: gig.city,
      salary: gig.salary,
      date: gig.date ? new Date(gig.date).toISOString().slice(0, 10) : '',
      requiredSkills: (gig.requiredSkills || []).join(', '),
      availability: gig.availability || [],
    });
    setMessage('');
  };

  const toggleAvailability = (slot) => {
    setEditing((prev) => ({
      ...prev,
      availability: prev.availability.includes(slot)
        ? prev.availability.filter((s) => s !== slot)
        : [...prev.availability, slot],
    }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await gigService.update(editing._id, {
        ...editing,
        salary: Number(editing.salary),
        requiredSkills: editing.requiredSkills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setEditing(null);
      setMessage('Gig updated.');
      await load();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await gigService.remove(deleteId);
      setDeleteId(null);
      setMessage('Gig deleted.');
      await load();
    } catch (err) {
      setMessage(err.message);
      setDeleteId(null);
    }
  };

  const handleComplete = async (id) => {
    try {
      await gigService.complete(id);
      setMessage('Gig marked as completed.');
      await load();
    } catch (err) {
      setMessage(err.message);
    }
  };

  if (loading) return <LoadingState label="Loading your gigs…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <section className="page-stack">
      <header className="page-header reveal">
        <div>
          <p className="eyebrow">Manage gigs</p>
          <h1>Your published work</h1>
          <p>Edit, delete, complete, or review candidates for each gig.</p>
        </div>
        <Link className="btn btn-primary" to="/business/create-gig">
          Create Gig
        </Link>
      </header>

      {message ? <p className="form-success">{message}</p> : null}

      {gigs.length === 0 ? (
        <EmptyState
          title="No gigs yet."
          description="Create your first gig to start receiving applications."
          action={
            <Link className="btn btn-primary" to="/business/create-gig">
              Create Gig
            </Link>
          }
        />
      ) : (
        <div className="list-stack">
          {gigs.map((gig) => (
            <article key={gig._id} className="list-card reveal">
              <div className="list-card-top">
                <div>
                  <h3>{gig.title}</h3>
                  <p className="muted">
                    {gig.city} · ₹{gig.salary} · {new Date(gig.date).toLocaleDateString()}
                  </p>
                </div>
                <StatusBadge status={gig.status} />
              </div>
              <p>{gig.description}</p>
              <div className="btn-row wrap">
                <Link className="btn btn-secondary" to={`/business/gigs/${gig._id}`}>
                  Details
                </Link>
                {gig.status === 'open' ? (
                  <button type="button" className="btn btn-secondary" onClick={() => startEdit(gig)}>
                    Edit
                  </button>
                ) : null}
                {gig.status === 'assigned' ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => handleComplete(gig._id)}
                  >
                    Complete Gig
                  </button>
                ) : null}
                {gig.status !== 'completed' ? (
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => setDeleteId(gig._id)}
                  >
                    Delete
                  </button>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}

      {editing ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <form className="modal-card form-surface" onSubmit={handleUpdate}>
            <h3>Edit gig</h3>
            <label>
              Title
              <input
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                required
              />
            </label>
            <label>
              Description
              <textarea
                rows={3}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                required
              />
            </label>
            <div className="form-grid">
              <label>
                Location
                <input
                  value={editing.location}
                  onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                  required
                />
              </label>
              <label>
                City
                <input
                  value={editing.city}
                  onChange={(e) => setEditing({ ...editing, city: e.target.value })}
                  required
                />
              </label>
              <label>
                Salary
                <input
                  type="number"
                  value={editing.salary}
                  onChange={(e) => setEditing({ ...editing, salary: e.target.value })}
                  required
                />
              </label>
              <label>
                Date
                <input
                  type="date"
                  value={editing.date}
                  onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                  required
                />
              </label>
            </div>
            <label>
              Skills
              <input
                value={editing.requiredSkills}
                onChange={(e) => setEditing({ ...editing, requiredSkills: e.target.value })}
                required
              />
            </label>
            <div className="chip-row selectable">
              {AVAILABILITY.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  className={`chip ${editing.availability.includes(slot) ? 'selected' : ''}`}
                  onClick={() => toggleAvailability(slot)}
                >
                  {slot}
                </button>
              ))}
            </div>
            <div className="btn-row">
              <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Delete this gig?"
        message="Applications for this gig will also be removed."
        confirmLabel="Delete"
        onCancel={() => setDeleteId(null)}
        onConfirm={handleDelete}
      />
    </section>
  );
};

export default BusinessGigs;
