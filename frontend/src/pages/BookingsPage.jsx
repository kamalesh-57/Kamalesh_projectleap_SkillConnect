import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api, { getErrorMessage } from '../services/api.js';
import { useAuth } from '../context/useAuth.js';
import StatusBadge from '../components/StatusBadge.jsx';
import { EmptyState, Loading, Notice } from '../components/Notice.jsx';

export default function BookingsPage() {
  const { user } = useAuth();
  const location = useLocation();
  const isProvider = user.role === 'provider';
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState(location.state?.message || '');

  const loadBookings = useCallback(() => {
    api.get(`/bookings/${isProvider ? 'provider' : 'customer'}`)
      .then(({ data }) => setBookings(data.bookings))
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false));
  }, [isProvider]);

  useEffect(() => { loadBookings(); }, [loadBookings]);

  async function changeStatus(booking, status) {
    setError('');
    setMessage('');
    setLoading(true);
    try {
      if (status === 'cancelled') await api.delete(`/bookings/${booking._id}`);
      else await api.put(`/bookings/${booking._id}/status`, { status });
      setMessage(`Request ${status}.`);
      loadBookings();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      setLoading(false);
    }
  }

  return (
    <section className="section container">
      <div className="page-intro"><span className="eyebrow">{isProvider ? 'YOUR WORK, ALL IN ONE PLACE' : 'KEEP TRACK OF YOUR REQUESTS'}</span><h1>{isProvider ? 'Service requests' : 'My bookings'}</h1><p>{isProvider ? 'Review new requests and manage your upcoming work.' : 'See every request, its status, and what happens next.'}</p></div>
      {message && <Notice type="success" onClose={() => setMessage('')}>{message}</Notice>}
      {error && <Notice>{error}</Notice>}
      {loading ? <Loading label="Loading your bookings…" /> : bookings.length ? (
        <div className="booking-list">{bookings.map((booking) => {
          const otherParty = isProvider ? booking.customerId : booking.providerId;
          return (
            <article className="booking-row" key={booking._id}>
              <div className="booking-row-main">
                <div className="booking-row-heading"><div><span className="category-label">{booking.service}</span><h2>{isProvider ? `Request from ${otherParty?.name || 'customer'}` : `With ${otherParty?.name || 'provider'}`}</h2></div><StatusBadge status={booking.status} /></div>
                <p className="booking-description">{booking.description}</p>
                <div className="booking-meta"><span>◷ {new Date(booking.requestedDate).toLocaleString()}</span><span>⌖ {booking.requestedLocation}</span></div>
                {isProvider && otherParty?.phone && <div className="booking-meta"><span>☎ {otherParty.phone}</span><span>{otherParty.email}</span></div>}
              </div>
              <div className="booking-row-actions">
                {isProvider && booking.status === 'pending' && <><button className="button button-primary button-small" onClick={() => changeStatus(booking, 'accepted')}>Accept</button><button className="button button-outline button-small" onClick={() => changeStatus(booking, 'rejected')}>Decline</button></>}
                {isProvider && booking.status === 'accepted' && <button className="button button-primary button-small" onClick={() => changeStatus(booking, 'completed')}>Mark completed</button>}
                {!isProvider && booking.status === 'pending' && <button className="button button-outline button-small button-danger" onClick={() => changeStatus(booking, 'cancelled')}>Cancel request</button>}
                {!isProvider && booking.status === 'completed' && <Link className="button button-primary button-small" to="/reviews">Leave a review</Link>}
              </div>
            </article>
          );
        })}</div>
      ) : <EmptyState title={isProvider ? 'No requests just yet' : 'Your bookings will show up here'}>{isProvider ? 'Customers can request your service once your profile is verified and available.' : 'Find a professional near you and send your first request.'}<br /><Link className="text-link" to="/services">Browse services →</Link></EmptyState>}
    </section>
  );
}
