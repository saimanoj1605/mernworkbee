export const StatusBadge = ({ status }) => {
  const value = String(status || 'pending').toLowerCase();
  return <span className={`status-badge status-${value}`}>{value}</span>;
};

export const StatCard = ({ label, value, hint }) => (
  <article className="stat-card reveal">
    <p className="stat-label">{label}</p>
    <p className="stat-value">{value}</p>
    {hint ? <p className="stat-hint">{hint}</p> : null}
  </article>
);

export const LoadingState = ({ label = 'Loading…' }) => (
  <div className="state-box loading-state" role="status">
    <div className="spinner" aria-hidden="true" />
    <p>{label}</p>
  </div>
);

export const EmptyState = ({ title, description, action }) => (
  <div className="state-box empty-state">
    <h3>{title}</h3>
    <p>{description}</p>
    {action}
  </div>
);

export const ErrorState = ({ message, onRetry }) => (
  <div className="state-box error-state">
    <h3>Something went wrong</h3>
    <p>{message || 'Unable to load data.'}</p>
    {onRetry ? (
      <button type="button" className="btn btn-secondary" onClick={onRetry}>
        Try Again
      </button>
    ) : null}
  </div>
);

export const ConfirmDialog = ({ open, title, message, confirmLabel = 'Confirm', onConfirm, onCancel }) => {
  if (!open) return null;
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <h3>{title}</h3>
        <p>{message}</p>
        <div className="btn-row">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export const GigCard = ({ gig, action }) => {
  const businessName =
    gig.businessProfile?.businessName || gig.business?.name || 'Local Business';
  const dateLabel = gig.date
    ? new Date(gig.date).toLocaleDateString(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : 'Flexible';

  return (
    <article className="gig-card reveal">
      <div className="gig-card-top">
        <div>
          <p className="eyebrow">{businessName}</p>
          <h3>{gig.title}</h3>
        </div>
        <StatusBadge status={gig.status || 'open'} />
      </div>
      <p className="gig-desc">{gig.description}</p>
      <div className="gig-meta">
        <span>{gig.city || gig.location}</span>
        <span>₹{gig.salary}</span>
        <span>{dateLabel}</span>
      </div>
      {gig.requiredSkills?.length ? (
        <div className="chip-row">
          {gig.requiredSkills.slice(0, 4).map((skill) => (
            <span key={skill} className="chip">
              {skill}
            </span>
          ))}
        </div>
      ) : null}
      {action ? <div className="gig-card-action">{action}</div> : null}
    </article>
  );
};
