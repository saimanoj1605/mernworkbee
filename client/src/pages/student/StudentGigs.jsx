import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { gigService } from '../../services/gigService';
import { EmptyState, ErrorState, GigCard, LoadingState } from '../../components/common/UI';

const StudentGigs = () => {
  const [gigs, setGigs] = useState([]);
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async (params = {}) => {
    setLoading(true);
    setError('');
    try {
      const data = await gigService.list(params);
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

  const handleSearch = (e) => {
    e.preventDefault();
    load({ search, city });
  };

  return (
    <section className="page-stack">
      <header className="page-header reveal">
        <div>
          <p className="eyebrow">Browse</p>
          <h1>Open gigs near you</h1>
          <p>Only open opportunities from local businesses appear here.</p>
        </div>
      </header>

      <form className="filter-bar reveal" onSubmit={handleSearch}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title"
          aria-label="Search gigs"
        />
        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="City"
          aria-label="Filter by city"
        />
        <button className="btn btn-secondary" type="submit">
          Search
        </button>
      </form>

      {loading ? <LoadingState label="Finding gigs…" /> : null}
      {error ? <ErrorState message={error} onRetry={() => load({ search, city })} /> : null}

      {!loading && !error && gigs.length === 0 ? (
        <EmptyState
          title="No gigs available right now."
          description="Check back soon for new opportunities."
          action={
            <button className="btn btn-secondary" type="button" onClick={() => load()}>
              Refresh
            </button>
          }
        />
      ) : null}

      <div className="gig-grid">
        {gigs.map((gig) => (
          <GigCard
            key={gig._id}
            gig={gig}
            action={
              <Link className="btn btn-primary" to={`/student/gigs/${gig._id}`}>
                View details
              </Link>
            }
          />
        ))}
      </div>
    </section>
  );
};

export default StudentGigs;
