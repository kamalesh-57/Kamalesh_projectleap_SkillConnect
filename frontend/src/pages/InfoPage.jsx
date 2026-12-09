import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Notice } from '../components/Notice.jsx';

export default function InfoPage({ type }) {
  const isContact = type === 'contact';
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  function submit(event) {
    event.preventDefault();
    const subject = encodeURIComponent(`SkillConnect message from ${form.name}`);
    const body = encodeURIComponent(`${form.message}\n\nFrom: ${form.name} (${form.email})`);
    window.location.href = `mailto:hello@skillconnect.in?subject=${subject}&body=${body}`;
    setSent(true);
    setError('');
  }

  return isContact ? (
    <section className="section container info-page">
      <div className="info-copy"><span className="eyebrow">WE’RE HERE TO HELP</span><h1>Let’s talk.</h1><p>Questions about finding a service, setting up your provider profile, or anything else? Send us a note and we’ll be glad to help.</p><div className="contact-detail"><span>✉</span><div><strong>Email us</strong><p>hello@skillconnect.in</p></div></div><div className="contact-detail"><span>◷</span><div><strong>Our hours</strong><p>Monday–Friday, 9am–6pm IST</p></div></div></div>
      <form className="panel form-stack contact-form" onSubmit={submit}><h2>Send us a message</h2>{sent && <Notice type="success">Your email app should open with the message ready to send.</Notice>}{error && <Notice>{error}</Notice>}<label>Your name<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label><label>Email address<input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label><label>How can we help?<textarea required rows="5" value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} /></label><button className="button button-primary">Open email to send <span>→</span></button></form>
    </section>
  ) : (
    <section className="section container about-page">
      <div className="about-hero"><span className="eyebrow">A BETTER WAY TO FIND YOUR PEOPLE</span><h1>Good work happens when the right people find each other.</h1><p>SkillConnect brings local customers and talented service providers together, so everyday jobs become easier and great skills get the recognition they deserve.</p></div>
      <div className="about-grid"><article><span className="about-icon">⌖</span><h2>Rooted in your community</h2><p>Find professionals who understand your area and are ready to do great work close to home.</p></article><article><span className="about-icon">✓</span><h2>Built on trust</h2><p>Verified listings, clear service details, and real customer reviews help you make confident choices.</p></article><article><span className="about-icon">↗</span><h2>Opportunity for everyone</h2><p>Providers can showcase their skills, meet new customers, and grow their local business.</p></article></div>
      <div className="about-cta"><div><h2>There’s a place for your skills here.</h2><p>Join SkillConnect and meet the people who need what you do best.</p></div><Link to="/register?role=provider" className="button button-primary">Join as a provider <span>→</span></Link></div>
    </section>
  );
}
