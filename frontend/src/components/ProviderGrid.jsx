import ProviderCard from './ProviderCard.jsx';
import { EmptyState } from './Notice.jsx';

export default function ProviderGrid({ providers, emptyTitle = 'No providers found' }) {
  if (!providers?.length) {
    return <EmptyState title={emptyTitle}>Try a different search or check back later.</EmptyState>;
  }
  return <div className="provider-grid">{providers.map((provider) => (
    <ProviderCard key={provider._id} provider={provider} />
  ))}</div>;
}
