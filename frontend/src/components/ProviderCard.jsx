import { Link } from 'react-router-dom';

export default function ProviderCard({ provider }) {
  const user = provider.userId || {};
  return (
    <article className="provider-card">
      <div className="provider-card-top">
        <div className="avatar avatar-large">{(user.name || 'P').slice(0, 1).toUpperCase()}</div>
        <div className="provider-card-rating">
          <span>★</span> {Number(provider.averageRating || 0).toFixed(1)}
          <small>({provider.reviewCount || 0})</small>
        </div>
      </div>
      <div className="provider-card-content">
        <span className="category-label">{provider.category}</span>
        <h3>{user.name || 'Service provider'}</h3>
        <p className="provider-skills">{provider.skills?.slice(0, 3).join(' · ') || provider.category}</p>
        <p className="provider-location"><span>⌖</span> {provider.serviceLocation}</p>
        <div className="provider-card-bottom">
          <span><small>From</small><strong>₹{Number(provider.pricing || 0).toLocaleString('en-IN')}</strong></span>
          <Link className="button button-outline button-small" to={`/providers/${user._id || user.id || provider.userId}`}>View profile</Link>
        </div>
      </div>
    </article>
  );
}
