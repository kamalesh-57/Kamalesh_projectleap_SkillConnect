import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../services/api.js';
import { useAuth } from '../context/useAuth.js';
import { Notice } from '../components/Notice.jsx';

function localDateTimeMinimum() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
}

export default function BookingPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [provider, setProvider] = useState(null);
  const [form, setForm] = useState({ service: '', description: '', requestedDate: '', requestedLocation: user?.location || '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get(`/providers/${id}`)
      .then(({ data }) => {
        setProvider(data.provider);
        setForm((current) => ({ ...current, service: data.provider.category, requestedLocation: current.requestedLocation || data.provider.serviceLocation }));
      })
      .catch((requestError) => setError(getErrorMessage(requestError)));
  }, [id]);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post('/bookings', { ...form, providerId: id });
      navigate('/bookings', { state: { message: 'Your request was sent. The provider will respond soon.' } });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="section container narrow-page">
      <Link to={`/providers/${id}`} className="back-link">← Back to profile</Link>
      <div className="page-intro"><span className="eyebrow">MAKE A CONNECTION</span><h1>Request a service.</h1><p>Share a few details so your provider can plan the work.</p></div>
      {provider && <div className="booking-provider-summary"><span className="avatar">{provider.userId.name?.slice(0, 1)}</span><span><strong>{provider.userId.name}</strong><small>{provider.category} · from ₹{Number(provider.pricing).toLocaleString('en-IN')}</small></span></div>}
      <form className="panel form-stack" onSubmit={submit}>
        <Notice>{error}</Notice>
        <label>What service do you need?<input required maxLength="120" value={form.service} onChange={(event) => setForm({ ...form, service: event.target.value })} /></label>
        <label>Tell us about the work<textarea required rows="5" maxLength="2000" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Describe what you need help with…" /></label>
        <div className="form-row">
          <label>Preferred date and time<input required type="datetime-local" min={localDateTimeMinimum()} value={form.requestedDate} onChange={(event) => setForm({ ...form, requestedDate: event.target.value })} /></label>
          <label>Service location<input required maxLength="200" value={form.requestedLocation} onChange={(event) => setForm({ ...form, requestedLocation: event.target.value })} placeholder="Address or neighborhood" /></label>
        </div>
        <p className="form-hint">Sending a request does not confirm a booking. Your provider will accept or decline it.</p>
        <button className="button button-primary button-wide" disabled={submitting || !provider}>{submitting ? 'Sending request…' : 'Send booking request'} <span>→</span></button>
      </form>
    </section>
  );
}
