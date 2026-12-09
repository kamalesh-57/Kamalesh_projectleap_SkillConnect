import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../services/api.js';
import StatusBadge from '../components/StatusBadge.jsx';
import { EmptyState, Loading, Notice } from '../components/Notice.jsx';

export default function ReviewsPage() {
  const [bookings, setBookings] = useState([]);
  const [reviewed, setReviewed] = useState([]);
  const [ratings, setRatings] = useState({});
  const [comments, setComments] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    Promise.all([api.get('/bookings/customer'), api.get('/reviews/mine')])
      .then(([bookingResponse, reviewResponse]) => {
        setBookings(bookingResponse.data.bookings.filter((booking) => booking.status === 'completed'));
        setReviewed(reviewResponse.data.bookingIds);
      })
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false));
  }, []);

  async function submit(bookingId) {
    setError('');
    setMessage('');
    try {
      await api.post('/reviews', { bookingId, rating: Number(ratings[bookingId] || 5), comment: comments[bookingId] || '' });
      setReviewed((current) => [...current, bookingId]);
      setMessage('Thanks for sharing your experience.');
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  if (loading) return <Loading label="Loading completed bookings…" />;
  const pending = bookings.filter((booking) => !reviewed.includes(booking._id));
  return (
    <section className="section container">
      <div className="page-intro"><span className="eyebrow">HELP GOOD WORK GET NOTICED</span><h1>Reviews & ratings</h1><p>Share an honest note about a completed service.</p></div>
      {message && <Notice type="success">{message}</Notice>}{error && <Notice>{error}</Notice>}
      {pending.length ? <div className="review-booking-list">{pending.map((booking) => (
        <article className="review-form-card" key={booking._id}>
          <div className="review-form-heading"><div><span className="category-label">{booking.service}</span><h2>{booking.providerId?.name || 'Your provider'}</h2><p>Completed {new Date(booking.updatedAt).toLocaleDateString()}</p></div><StatusBadge status={booking.status} /></div>
          <label>Your rating<select value={ratings[booking._id] || 5} onChange={(event) => setRatings({ ...ratings, [booking._id]: event.target.value })}><option value="5">★★★★★ — Excellent</option><option value="4">★★★★☆ — Very good</option><option value="3">★★★☆☆ — Good</option><option value="2">★★☆☆☆ — Could be better</option><option value="1">★☆☆☆☆ — Poor</option></select></label>
          <label>Tell others about it<textarea rows="3" maxLength="1000" value={comments[booking._id] || ''} onChange={(event) => setComments({ ...comments, [booking._id]: event.target.value })} placeholder="What went well? What should others know?" /></label>
          <button className="button button-primary" onClick={() => submit(booking._id)}>Post review <span>→</span></button>
        </article>
      ))}</div> : <EmptyState title="No reviews to write right now">Completed bookings you haven’t reviewed will appear here. Reviews help your local community find great professionals.</EmptyState>}
    </section>
  );
}
