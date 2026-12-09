import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../services/api.js';
import { useAuth } from '../context/useAuth.js';
import { Notice } from '../components/Notice.jsx';

const blank = { name: '', phone: '', location: '', category: '', skills: '', experience: '0', description: '', serviceLocation: '', pricing: '0', availability: true };

export default function ProfilePage() {
  const { user, authenticate } = useAuth();
  const isProvider = user.role === 'provider';
  const [form, setForm] = useState({ ...blank, name: user.name, phone: user.phone || '', location: user.location || '' });
  const [verificationStatus, setVerificationStatus] = useState('');
  const [loading, setLoading] = useState(isProvider);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!isProvider) return;
    api.get('/providers/my-profile')
      .then(({ data }) => {
        const profile = data.provider;
        setVerificationStatus(profile.verificationStatus);
        setForm((current) => ({
          ...current,
          name: profile.userId.name,
          phone: profile.userId.phone || '',
          location: profile.userId.location || '',
          category: profile.category === 'Other' ? '' : profile.category,
          skills: profile.skills.join(', '),
          experience: String(profile.experience),
          description: profile.description.startsWith('Complete your professional profile') ? '' : profile.description,
          serviceLocation: profile.serviceLocation === 'Add your service area' ? '' : profile.serviceLocation,
          pricing: String(profile.pricing),
          availability: profile.availability,
        }));
      })
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false));
  }, [isProvider]);

  function update(event) {
    const { name, value, type, checked } = event.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const { data: userData } = await api.put('/auth/profile', { name: form.name, phone: form.phone, location: form.location });
      let updatedUser = userData.user;
      if (isProvider) {
        const { data } = await api.put('/providers/profile', {
          category: form.category,
          skills: form.skills.split(',').map((skill) => skill.trim()).filter(Boolean),
          experience: Number(form.experience),
          description: form.description,
          serviceLocation: form.serviceLocation,
          pricing: Number(form.pricing),
          availability: form.availability,
        });
        setVerificationStatus(data.provider.verificationStatus);
      }
      authenticate({ token: localStorage.getItem('skillconnect_token'), user: updatedUser });
      setSuccess('Your profile has been saved.');
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="page-state">Loading your profile…</div>;

  return (
    <section className="section container narrow-page">
      <div className="page-intro"><span className="eyebrow">YOUR ACCOUNT</span><h1>{isProvider ? 'Your professional profile' : 'Your profile'}</h1><p>{isProvider ? 'Help local customers get to know the work you do.' : 'Keep your contact details up to date.'}</p></div>
      {verificationStatus && <div className={`verification-note verification-${verificationStatus}`}><strong>Listing status: {verificationStatus}</strong><span>{verificationStatus === 'verified' ? 'Your profile is listed publicly.' : 'Complete your profile and submit it for admin review before it appears in search.'}</span></div>}
      {error && <Notice>{error}</Notice>}{success && <Notice type="success">{success}</Notice>}
      <form className="panel form-stack" onSubmit={submit}>
        <div className="profile-form-section"><h2>Personal details</h2>
          <label>Full name<input required name="name" maxLength="100" value={form.name} onChange={update} /></label>
          <div className="form-row"><label>Email address<input disabled value={user.email} /></label><label>Phone<input name="phone" type="tel" value={form.phone} onChange={update} /></label></div>
          <label>Your location<input name="location" value={form.location} onChange={update} placeholder="City or neighborhood" /></label>
        </div>
        {isProvider && <div className="profile-form-section"><h2>Professional details</h2>
          <div className="form-row"><label>Service category<input required name="category" value={form.category} onChange={update} placeholder="e.g. Electrical work" /></label><label>Skills <span className="optional">(comma separated)</span><input name="skills" value={form.skills} onChange={update} placeholder="Wiring, repairs, installation" /></label></div>
          <div className="form-row"><label>Years of experience<input type="number" min="0" max="80" name="experience" value={form.experience} onChange={update} /></label><label>Starting price (₹)<input type="number" min="0" step="1" name="pricing" value={form.pricing} onChange={update} /></label></div>
          <label>About your service<textarea required rows="5" maxLength="2000" name="description" value={form.description} onChange={update} placeholder="Describe your experience and what customers can expect…" /></label>
          <label>Areas you serve<input required name="serviceLocation" value={form.serviceLocation} onChange={update} placeholder="City, neighborhoods, or service radius" /></label>
          <label className="checkbox-label"><input type="checkbox" name="availability" checked={form.availability} onChange={update} /> I’m currently available for new requests</label>
        </div>}
        <button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : 'Save profile'} <span>→</span></button>
        {isProvider && <p className="form-hint">Need to update your public listing? <Link to="/dashboard">View your dashboard</Link>.</p>}
      </form>
    </section>
  );
}
