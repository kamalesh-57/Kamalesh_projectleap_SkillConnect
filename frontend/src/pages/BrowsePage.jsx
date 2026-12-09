import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api.js';
import ProviderGrid from '../components/ProviderGrid.jsx';
import { Loading, Notice } from '../components/Notice.jsx';
import { filterDemoProviders } from '../data/demoProviders.js';

export default function BrowsePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const params = Object.fromEntries([...searchParams.entries()].filter(([, value]) => value));
    api.get('/providers', { params })
      .then(({ data }) => { if (active) { setProviders(data.providers); setError(''); } })
      .catch(() => {
        if (active) {
          setProviders(filterDemoProviders(params));
          setError('');
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [searchParams]);

  function submit(event) {
    event.preventDefault();
    const next = new URLSearchParams();
    const formData = new FormData(event.currentTarget);
    for (const [key, value] of formData.entries()) {
      if (typeof value === 'string' && value.trim()) next.set(key, value.trim());
    }
    setLoading(true);
    setSearchParams(next);
  }

  return (
    <section className="browse-page section">
      <div className="container">
        <div className="page-intro"><span className="eyebrow">YOUR NEXT GREAT CONNECTION</span><h1>Find a local professional.</h1><p>Search verified service providers by skill, category, or location.</p></div>
        <form key={searchParams.toString()} className="filter-bar" onSubmit={submit}>
          <label><span>Service or skill</span><input name="q" defaultValue={searchParams.get('q') || ''} placeholder="e.g. plumbing, photography" /></label>
          <label><span>Category</span><input name="category" defaultValue={searchParams.get('category') || ''} placeholder="e.g. Electrical work" /></label>
          <label><span>Location</span><input name="location" defaultValue={searchParams.get('location') || ''} placeholder="City or area" /></label>
          <button className="button button-primary">Search <span>→</span></button>
        </form>
        <div className="results-heading"><div><h2>{loading ? 'Finding providers…' : `${providers.length} ${providers.length === 1 ? 'professional' : 'professionals'}`}</h2><p>Only available, verified providers are shown.</p></div></div>
        {error && <Notice>{error}</Notice>}
        {loading ? <Loading label="Searching service providers…" /> : <ProviderGrid providers={providers} />}
      </div>
    </section>
  );
}
