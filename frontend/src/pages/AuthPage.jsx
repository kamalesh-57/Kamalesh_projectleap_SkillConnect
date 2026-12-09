import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import api, { getErrorMessage } from '../services/api.js';
import { useAuth } from '../context/useAuth.js';
import { Notice } from '../components/Notice.jsx';

export default function AuthPage({ register = false }) {
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: searchParams.get('role') === 'provider' ? 'provider' : 'customer',
    phone: '',
    location: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { authenticate } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { data } = await api.post(`/auth/${register ? 'register' : 'login'}`, form);
      authenticate(data);
      navigate(location.state?.from || (data.user.role === 'provider' ? '/profile' : '/dashboard'), { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-page">
      <div className="auth-card">
        <Link to="/" className="logo auth-logo"><span className="logo-icon">S</span><span>Skill<span className="logo-accent">Connect</span></span></Link>
        <span className="eyebrow">{register ? 'LET’S GET YOU STARTED' : 'WELCOME BACK'}</span>
        <h1>{register ? 'Create your account' : 'Good to see you again.'}</h1>
        <p className="auth-subtitle">{register ? 'Join your local community of customers and skilled professionals.' : 'Log in to pick up where you left off.'}</p>
        <Notice>{error}</Notice>
        <form className="form-stack" onSubmit={submit}>
          {register && <label>Full name<input name="name" required maxLength="100" autoComplete="name" value={form.name} onChange={update} placeholder="Your name" /></label>}
          <label>Email address<input name="email" type="email" required autoComplete="email" value={form.email} onChange={update} placeholder="you@example.com" /></label>
          <label>Password<input name="password" type="password" required minLength="8" autoComplete={register ? 'new-password' : 'current-password'} value={form.password} onChange={update} placeholder={register ? 'At least 8 characters' : 'Your password'} /></label>
          {register && (
            <>
              <label>I’m here to…<select name="role" value={form.role} onChange={update}><option value="customer">Find and book services</option><option value="provider">Offer my professional services</option></select></label>
              <div className="form-row">
                <label>Phone <span className="optional">(optional)</span><input name="phone" type="tel" value={form.phone} onChange={update} placeholder="+91 98765 43210" /></label>
                <label>Your city <span className="optional">(optional)</span><input name="location" value={form.location} onChange={update} placeholder="e.g. Coimbatore" /></label>
              </div>
            </>
          )}
          <button className="button button-primary button-wide" disabled={submitting}>{submitting ? 'Please wait…' : register ? 'Create account' : 'Log in'} <span>→</span></button>
        </form>
        <p className="auth-switch">{register ? 'Already part of SkillConnect?' : 'New to SkillConnect?'} <Link to={register ? '/login' : '/register'}>{register ? 'Log in' : 'Create an account'}</Link></p>
      </div>
      <aside className="auth-aside"><div className="auth-aside-inner"><span className="aside-spark">✳</span><h2>A good neighbor knows a good pro.</h2><p>Find the local talent that makes life a little easier.</p><span className="aside-signature">The SkillConnect community</span></div></aside>
    </section>
  );
}
