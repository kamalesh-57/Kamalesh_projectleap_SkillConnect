import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api.js';
import { useAuth } from '../context/useAuth.js';
import { Loading, Notice } from '../components/Notice.jsx';
import { demoProviders } from '../data/demoProviders.js';

export default function ProviderPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [provider, setProvider] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/providers/${id}`)
      .then(({ data }) => { setProvider(data.provider); setReviews(data.reviews); })
      .catch(() => {
        const demo = demoProviders.find((item) => item.userId._id === id);
        if (demo) {
          setProvider(demo);
          setReviews([]);
          setError('');
        } else {
          setError('Provider not found.');
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loading label="Loading professional profile…" />;
  if (error || !provider) return <section className="section container"><Notice>{error || 'Provider not found.'}</Notice><Link className="text-link" to="/services">← Back to services</Link></section>;
  const person = provider.userId;
  const bookingLink = user ? `/booking/${person._id}` : `/login`;

  return (
    <section className="section profile-page container">
      <Link to="/services" className="back-link">← Back to professionals</Link>
      <div className="profile-layout">
        <div className="profile-main">
          <div className="profile-heading">
            <div className="avatar avatar-xl">{person.name?.slice(0, 1).toUpperCase()}</div>
            <div><span className="category-label">{provider.category}</span><h1>{person.name}</h1><p>{provider.serviceLocation} <span>·</span> {provider.experience} years of experience</p></div>
          </div>
          <div className="profile-body">
            <div className="profile-section"><h2>About</h2><p>{provider.description}</p></div>
            <div className="profile-section"><h2>Skills & services</h2><div className="tag-list">{provider.skills?.length ? provider.skills.map((skill) => <span className="skill-tag" key={skill}>{skill}</span>) : <span className="skill-tag">{provider.category}</span>}</div></div>
            <div className="profile-section">
              <div className="profile-section-title"><h2>Customer reviews</h2><span className="rating-large">★ {Number(provider.averageRating || 0).toFixed(1)} <small>({provider.reviewCount || 0})</small></span></div>
              {reviews.length ? <div className="review-list">{reviews.map((review) => <article className="review-card" key={review._id}><div className="review-top"><strong>{review.customerId?.name || 'Customer'}</strong><span>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span></div><p>{review.comment || 'Service completed.'}</p><small>{new Date(review.createdAt).toLocaleDateString()}</small></article>)}</div> : <p className="muted-copy">No reviews yet. Be among the first to work with {person.name.split(' ')[0]}.</p>}
            </div>
          </div>
        </div>
        <aside className="profile-sidebar">
          <div className="booking-card"><span className="eyebrow">PROFESSIONAL SERVICE</span><div className="price-display">₹{Number(provider.pricing || 0).toLocaleString('en-IN')}<small> starting price</small></div><div className="booking-fact"><span>★</span> {Number(provider.averageRating || 0).toFixed(1)} rating <span className="dot-separator">·</span> {provider.reviewCount || 0} reviews</div><div className="booking-fact"><span>⌖</span> Serves {provider.serviceLocation}</div>{provider.availability ? <Link to={user?.role === 'customer' ? bookingLink : '/login'} className="button button-primary button-wide">{user?.role === 'customer' ? 'Request a booking' : 'Log in to book'} <span>→</span></Link> : <button className="button button-disabled button-wide" disabled>Currently unavailable</button>}<p className="booking-note">You’ll hear back from {person.name.split(' ')[0]} once they review your request.</p></div>
          <div className="profile-trust"><span>✓</span><div><strong>Verified professional</strong><p>Identity and profile checked by our team.</p></div></div>
        </aside>
      </div>
    </section>
  );
}
