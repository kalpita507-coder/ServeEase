import { Icon, Stars, Avatar } from './Layout.jsx';
import { inr } from '../data.js';

export default function ProviderCard({ provider, onOpen, extraReviews = 0, note }) {
  const cheapest = provider.services.filter((s) => s.active).sort((a, b) => a.price - b.price)[0];
  return (
    <article className="provider-card">
      <button type="button" className="provider-card-img" onClick={() => onOpen(provider.id)} aria-label={`View ${provider.business}`}>
        <img src={provider.img} alt={provider.business} loading="lazy" />
        <span className="provider-card-cat">{provider.category}</span>
        {provider.verified && <span className="verified-badge"><Icon name="shield" size={13} /> Verified</span>}
      </button>
      <div className="provider-card-body">
        <div className="provider-card-head">
          <Avatar name={provider.name} src={provider.avatar} size={46} />
          <div className="min-w-0">
            <h3 className="truncate">{provider.business}</h3>
            <p className="muted small truncate">{provider.name} • {provider.experience}</p>
          </div>
        </div>
        <div className="provider-meta">
          <span className="rating-chip"><Icon name="star" size={13} /> {provider.rating.toFixed(1)} <span className="muted">({provider.reviewCount + extraReviews})</span></span>
          <span className="meta-item"><Icon name="brief" size={13} /> {provider.jobsDone}+ jobs</span>
          <span className="meta-item"><Icon name="clock" size={13} /> Responds {provider.responseTime}</span>
        </div>
        <p className="meta-item area-line"><Icon name="pin" size={14} /> {provider.area}</p>
        {note && <p className="provider-note"><Icon name="pin" size={13} /> {note}</p>}
        <div className="provider-card-foot">
          <div>
            <span className="price-from">from</span>
            <strong className="price">{inr(cheapest ? cheapest.price : provider.priceFrom)}</strong>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => onOpen(provider.id)}>View &amp; Book</button>
        </div>
      </div>
    </article>
  );
}

export function ProviderSkeleton() {
  return (
    <div className="provider-card skeleton-card" aria-hidden="true">
      <div className="skel skel-img" />
      <div className="provider-card-body">
        <div className="skel skel-line w60" /><div className="skel skel-line w85" /><div className="skel skel-line w45" />
        <div className="skel skel-btn" />
      </div>
    </div>
  );
}
