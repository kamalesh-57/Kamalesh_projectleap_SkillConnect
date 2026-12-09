import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../services/api.js';
import { useAuth } from '../context/useAuth.js';
import StatusBadge from '../components/StatusBadge.jsx';
import { EmptyState, Loading, Notice } from '../components/Notice.jsx';

function CustomerDashboard({ user }) {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => {
    api.get('/bookings/customer').then(({ data }) => setBookings(data.bookings)).catch((requestError) => setError(getErrorMessage(requestError)));
  }, []);
  const active = bookings.filter((booking) => ['pending', 'accepted'].includes(booking.status)).length;
  return (
    <section className="section container dashboard-page">
      <div className="dashboard-welcome"><div><span className="eyebrow">CUSTOMER DASHBOARD</span><h1>Good to see you, {user.name.split(' ')[0]}.</h1><p>Keep an eye on your requests and find the local help you need.</p></div><Link className="button button-primary" to="/services">Find a professional <span>→</span></Link></div>
      {error && <Notice>{error}</Notice>}
      <div className="stats-grid"><article className="stat-card"><span>ACTIVE REQUESTS</span><strong>{active}</strong><small>Waiting for service</small></article><article className="stat-card"><span>TOTAL BOOKINGS</span><strong>{bookings.length}</strong><small>Across your account</small></article><article className="stat-card"><span>COMPLETED</span><strong>{bookings.filter((booking) => booking.status === 'completed').length}</strong><small><Link to="/reviews">Leave a review →</Link></small></article></div>
      <div className="dashboard-section-heading"><div><h2>Recent bookings</h2><p>Your latest service requests.</p></div><Link className="text-link" to="/bookings">View all →</Link></div>
      {bookings.length ? <div className="booking-list">{bookings.slice(0, 4).map((booking) => <article className="booking-row compact-booking" key={booking._id}><div><span className="category-label">{booking.service}</span><h3>{booking.providerId?.name || 'Provider'}</h3><p className="booking-meta">Requested {new Date(booking.createdAt).toLocaleDateString()}</p></div><StatusBadge status={booking.status} /></article>)}</div> : <EmptyState title="Your next connection starts here">Find local professionals and send your first request.<br /><Link className="text-link" to="/services">Browse services →</Link></EmptyState>}
    </section>
  );
}

function ProviderDashboard({ user }) {
  const [profile, setProfile] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    Promise.all([api.get('/providers/my-profile'), api.get('/bookings/provider')])
      .then(([profileResponse, bookingResponse]) => { setProfile(profileResponse.data.provider); setBookings(bookingResponse.data.bookings); })
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false));
  }, []);
  if (loading) return <Loading label="Loading your professional dashboard…" />;
  const pending = bookings.filter((booking) => booking.status === 'pending').length;
  return (
    <section className="section container dashboard-page">
      <div className="dashboard-welcome"><div><span className="eyebrow">PROVIDER DASHBOARD</span><h1>Welcome back, {user.name.split(' ')[0]}.</h1><p>Your work makes your community better. Here’s what’s happening.</p></div><Link className="button button-primary" to="/profile">Edit your profile <span>→</span></Link></div>
      {error && <Notice>{error}</Notice>}
      {profile && profile.verificationStatus !== 'verified' && <div className="verification-note verification-pending"><strong>Your public listing isn’t live yet.</strong><span>Profile status: {profile.verificationStatus}. Make sure your details are complete, then our team will review your listing.</span></div>}
      <div className="stats-grid"><article className="stat-card"><span>NEW REQUESTS</span><strong>{pending}</strong><small>Need your attention</small></article><article className="stat-card"><span>ALL REQUESTS</span><strong>{bookings.length}</strong><small>Since joining</small></article><article className="stat-card"><span>YOUR RATING</span><strong>{Number(profile?.averageRating || 0).toFixed(1)} <span className="rating-star">★</span></strong><small>{profile?.reviewCount || 0} customer reviews</small></article></div>
      <div className="dashboard-section-heading"><div><h2>Latest requests</h2><p>Respond promptly to keep customers in the loop.</p></div><Link className="text-link" to="/bookings">Manage requests →</Link></div>
      {bookings.length ? <div className="booking-list">{bookings.slice(0, 4).map((booking) => <article className="booking-row compact-booking" key={booking._id}><div><span className="category-label">{booking.service}</span><h3>{booking.customerId?.name || 'Customer'}</h3><p className="booking-meta">{new Date(booking.requestedDate).toLocaleString()}</p></div><StatusBadge status={booking.status} /></article>)}</div> : <EmptyState title="No service requests yet">Keep your profile up to date so customers know what you offer.<br /><Link className="text-link" to="/profile">Update your profile →</Link></EmptyState>}
    </section>
  );
}

function AdminDashboard() {
  const [tab, setTab] = useState('providers');
  const [data, setData] = useState({ stats: null, providers: [], users: [], bookings: [], reviews: [] });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setError('');
    try {
      const [stats, providers, users, bookings, reviews] = await Promise.all([
        api.get('/admin/stats'), api.get('/admin/providers'), api.get('/admin/users'), api.get('/admin/bookings'), api.get('/admin/reviews'),
      ]);
      setData({
        stats: stats.data.stats,
        providers: providers.data.providers,
        users: users.data.users,
        bookings: bookings.data.bookings,
        reviews: reviews.data.reviews,
      });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  async function action(url, method, body, doneMessage) {
    setLoading(true);
    setError('');
    setMessage('');
    try {
      await api({ url, method, data: body });
      setMessage(doneMessage);
      await loadData();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      setLoading(false);
    }
  }

  return (
    <section className="section container dashboard-page admin-page">
      <div className="dashboard-welcome"><div><span className="eyebrow">PLATFORM ADMINISTRATION</span><h1>Good morning, Admin.</h1><p>Review listings and keep the SkillConnect community healthy.</p></div></div>
      {message && <Notice type="success">{message}</Notice>}{error && <Notice>{error}</Notice>}
      {data.stats && <div className="stats-grid"><article className="stat-card"><span>CUSTOMERS</span><strong>{data.stats.customers}</strong></article><article className="stat-card"><span>PROVIDERS</span><strong>{data.stats.providers}</strong></article><article className="stat-card"><span>BOOKINGS</span><strong>{data.stats.bookings}</strong></article><article className="stat-card"><span>AWAITING REVIEW</span><strong>{data.stats.pendingVerification}</strong></article></div>}
      <div className="admin-tabs" role="tablist">
        {[['providers', 'Provider listings'], ['users', 'Users'], ['bookings', 'Bookings'], ['reviews', 'Reviews']].map(([value, label]) => <button key={value} role="tab" aria-selected={tab === value} className={tab === value ? 'admin-tab active' : 'admin-tab'} onClick={() => setTab(value)}>{label}</button>)}
      </div>
      {loading ? <Loading label="Loading platform data…" /> : (
        <div className="admin-table-wrap">
          {tab === 'providers' && <table><thead><tr><th>Professional</th><th>Service</th><th>Location</th><th>Status</th><th>Actions</th></tr></thead><tbody>{data.providers.map((provider) => <tr key={provider._id}><td><strong>{provider.userId?.name || 'Deleted user'}</strong><small>{provider.userId?.email}</small></td><td>{provider.category}</td><td>{provider.serviceLocation}</td><td><StatusBadge status={provider.verificationStatus} /></td><td className="table-actions">{provider.verificationStatus !== 'verified' && <button className="button button-small button-primary" onClick={() => action(`/admin/providers/${provider._id}/verify`, 'put', { status: 'verified' }, 'Provider verified.')}>Verify</button>}{provider.verificationStatus !== 'rejected' && <button className="button button-small button-outline" onClick={() => action(`/admin/providers/${provider._id}/verify`, 'put', { status: 'rejected' }, 'Provider listing rejected.')}>Reject</button>}<button className="button button-small button-danger-quiet" onClick={() => action(`/admin/providers/${provider._id}`, 'delete', undefined, 'Provider listing removed.')}>Remove listing</button></td></tr>)}</tbody></table>}
          {tab === 'users' && <table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Action</th></tr></thead><tbody>{data.users.map((person) => <tr key={person._id}><td>{person.name}</td><td>{person.email}</td><td><span className="category-label">{person.role}</span></td><td>{new Date(person.createdAt).toLocaleDateString()}</td><td><button className="button button-small button-danger-quiet" onClick={() => action(`/admin/users/${person._id}`, 'delete', undefined, 'User and associated records removed.')}>Remove account</button></td></tr>)}</tbody></table>}
          {tab === 'bookings' && <table><thead><tr><th>Service</th><th>Customer</th><th>Provider</th><th>Date</th><th>Status</th></tr></thead><tbody>{data.bookings.map((booking) => <tr key={booking._id}><td>{booking.service}</td><td>{booking.customerId?.name || 'Removed'}</td><td>{booking.providerId?.name || 'Removed'}</td><td>{new Date(booking.requestedDate).toLocaleDateString()}</td><td><StatusBadge status={booking.status} /></td></tr>)}</tbody></table>}
          {tab === 'reviews' && <table><thead><tr><th>Customer</th><th>Provider</th><th>Rating</th><th>Review</th><th>Action</th></tr></thead><tbody>{data.reviews.map((review) => <tr key={review._id}><td>{review.customerId?.name || 'Removed'}</td><td>{review.providerId?.name || 'Removed'}</td><td className="review-stars">{'★'.repeat(review.rating)}</td><td className="review-table-comment">{review.comment || '—'}</td><td><button className="button button-small button-danger-quiet" onClick={() => action(`/admin/reviews/${review._id}`, 'delete', undefined, 'Review removed.')}>Remove review</button></td></tr>)}</tbody></table>}
          {!data[tab]?.length && <EmptyState title={`No ${tab} to show`}>Platform activity will appear here as people start using SkillConnect.</EmptyState>}
        </div>
      )}
    </section>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  if (user.role === 'admin') return <AdminDashboard />;
  if (user.role === 'provider') return <ProviderDashboard user={user} />;
  return <CustomerDashboard user={user} />;
}
