import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { gigService } from '../../services/gigService';

const AVAILABILITY = ['Morning', 'Afternoon', 'Evening'];

const CreateGig = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    description: '',
    location: '',
    city: '',
    salary: '',
    date: '',
    requiredSkills: '',
    availability: [],
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const toggleAvailability = (slot) => {
    setForm((prev) => ({
      ...prev,
      availability: prev.availability.includes(slot)
        ? prev.availability.filter((s) => s !== slot)
        : [...prev.availability, slot],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (Number(form.salary) <= 0) {
        throw new Error('Salary must be a positive number');
      }
      if (!form.availability.length) {
        throw new Error('Select at least one availability slot');
      }

      const skills = form.requiredSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      if (!skills.length) {
        throw new Error('Add at least one required skill');
      }

      await gigService.create({
        ...form,
        salary: Number(form.salary),
        requiredSkills: skills,
      });

      navigate('/business/gigs');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="page-stack">
      <header className="page-header reveal">
        <div>
          <p className="eyebrow">Create gig</p>
          <h1>Publish a new opportunity</h1>
          <p>Students will see this gig as soon as it is open.</p>
        </div>
      </header>

      <form className="form-surface wide reveal" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label className="full">
            Title
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Event Helper"
              required
            />
          </label>
          <label className="full">
            Description
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Help with event setup."
              required
            />
          </label>
          <label>
            Location
            <input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              required
            />
          </label>
          <label>
            City
            <input
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              required
            />
          </label>
          <label>
            Salary (₹)
            <input
              type="number"
              min="1"
              value={form.salary}
              onChange={(e) => setForm({ ...form, salary: e.target.value })}
              required
            />
          </label>
          <label>
            Date
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              required
            />
          </label>
          <label className="full">
            Required skills (comma separated)
            <input
              value={form.requiredSkills}
              onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })}
              placeholder="Communication"
              required
            />
          </label>
        </div>

        <fieldset className="chip-fieldset">
          <legend>Availability</legend>
          <div className="chip-row selectable">
            {AVAILABILITY.map((slot) => (
              <button
                key={slot}
                type="button"
                className={`chip ${form.availability.includes(slot) ? 'selected' : ''}`}
                onClick={() => toggleAvailability(slot)}
              >
                {slot}
              </button>
            ))}
          </div>
        </fieldset>

        {error ? <p className="form-error">{error}</p> : null}
        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? 'Publishing…' : 'Publish Gig'}
        </button>
      </form>
    </section>
  );
};

export default CreateGig;
