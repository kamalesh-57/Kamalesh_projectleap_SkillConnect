import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../services/api.js';
import ProviderGrid from '../components/ProviderGrid.jsx';
import { Loading, Notice } from '../components/Notice.jsx';

const categories = [
  { icon: '⌂', title: 'Home services', tags: 'Electricians · Plumbers · Mechanics', query: 'Electrician' },
  { icon: '✎', title: 'Design & creative', tags: 'Graphic design · Photography · Tailoring', query: 'Graphic design' },
  { icon: '⌘', title: 'Digital services', tags: 'Web development · Technicians · Video editing', query: 'Web development' },
  { icon: '▤', title: 'Learning', tags: 'Home tutors · Music lessons', query: 'Tutor' },
];

export default function HomePage() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [service, setService] = useState('');
  const [location, setLocation] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/providers')
      .then(({ data }) => setProviders(data.providers.slice(0, 3)))
      .catch((requestError) => {
        setProviders([]);
        setError(getErrorMessage(requestError));
      })
      .finally(() => setLoading(false));
  }, []);

  function search(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (service.trim()) params.set('q', service.trim());
    if (location.trim()) params.set('location', location.trim());
    navigate(`/services?${params.toString()}`);
  }

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="eyebrow"><span className="eyebrow-dot" /> LOCAL TALENT, ONE CONNECTION AWAY</span>
            <h1>Find the right people for <span>every job.</span></h1>
            <p>From a quick fix at home to your next big idea, meet skilled local professionals you can count on.</p>
            <form className="hero-search" onSubmit={search}>
              <label className="search-field"><span>⌕</span><input aria-label="Service" placeholder="What service do you need?" value={service} onChange={(event) => setService(event.target.value)} /></label>
              <label className="search-field location-field"><span>⌖</span><input aria-label="Location" placeholder="City or area" value={location} onChange={(event) => setLocation(event.target.value)} /></label>
              <button className="button button-primary" type="submit">Find a pro <span>→</span></button>
            </form>
            <p className="hero-hint">Popular: <button onClick={() => { setService('Electrician'); navigate('/services?q=Electrician'); }}>Electricians</button> · <button onClick={() => { setService('Tutor'); navigate('/services?q=Tutor'); }}>Tutors</button> · <button onClick={() => { setService('Photography'); navigate('/services?q=Photography'); }}>Photographers</button></p>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <div className="hero-visual-orbit orbit-one" /><div className="hero-visual-orbit orbit-two" />
            <div className="hero-monogram">S<span>+</span></div>
            <div className="visual-note visual-note-top"><span className="visual-note-icon">✓</span><span><strong>Good people</strong><small>Right in your neighborhood</small></span></div>
            <div className="visual-note visual-note-bottom"><span className="star-mark">★</span><span><strong>Work you can trust</strong><small>Reviews from real customers</small></span></div>
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="section-heading">
          <div><span className="eyebrow">A LITTLE HELP GOES A LONG WAY</span><h2>What can we help with?</h2><p>Explore services for all the things on your to-do list.</p></div>
          <Link className="text-link" to="/services">Browse everything <span>→</span></Link>
        </div>
        <div className="category-grid">
          {categories.map((category, index) => (
            <Link to={`/services?q=${encodeURIComponent(category.query)}`} className={`category-card category-${index + 1}`} key={category.title}>
              <span className="category-icon">{category.icon}</span><span className="category-arrow">↗</span>
              <h3>{category.title}</h3><p>{category.tags}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section featured-section">
        <div className="container">
          <div className="section-heading">
            <div><span className="eyebrow">MEET YOUR NEXT FAVORITE PRO</span><h2>Skilled people. Nearby.</h2><p>Browse verified professionals offering services in your community.</p></div>
            <Link className="text-link" to="/services">See all providers <span>→</span></Link>
          </div>
          {error && <Notice>{error}</Notice>}
          {loading ? <Loading label="Finding local professionals…" /> : <ProviderGrid providers={providers} />}
        </div>
      </section>

      <section className="section container how-section">
        <div className="section-heading centered"><div><span className="eyebrow">SIMPLE FROM START TO FINISH</span><h2>Good work starts here.</h2></div></div>
        <div className="steps-grid">
          {[['01', 'Find your person', 'Search by service and location to find the right professional for the job.'], ['02', 'Send a request', 'Tell them what you need and when. Your provider will get back to you.'], ['03', 'Get it done', 'Connect, get the work done, and share your experience with the community.']].map(([number, title, copy]) => (
            <article className="step-card" key={number}><span className="step-number">{number}</span><h3>{title}</h3><p>{copy}</p></article>
          ))}
        </div>
      </section>

      <section className="container cta-section">
        <div><span className="eyebrow">YOUR SKILLS HAVE A PLACE HERE</span><h2>Turn what you do best into your next opportunity.</h2><p>Build your profile, meet new customers, and grow your local business with SkillConnect.</p></div>
        <Link className="button button-light" to="/register?role=provider">Offer your services <span>→</span></Link>
      </section>
    </>
  );
}
