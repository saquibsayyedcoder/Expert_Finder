import { Inbox, AlertTriangle } from 'lucide-react';

export function Loading({ label = 'Loading…' }) {
  return (
    <div className="state-block">
      <div className="spinner" />
      <p>{label}</p>
    </div>
  );
}

export function Empty({ title = 'Nothing here yet', body, icon: Icon = Inbox }) {
  return (
    <div className="state-block">
      <Icon size={28} />
      <h3>{title}</h3>
      {body && <p>{body}</p>}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state-block error">
      <AlertTriangle size={28} />
      <h3>Couldn't load that</h3>
      <p>{message || 'Something went wrong talking to the API.'}</p>
      {onRetry && (
        <button className="btn btn-ghost" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
