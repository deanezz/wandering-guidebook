import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { ArrowLeft, ArrowUpRight, CalendarDays, Clock3, MapPin, Star } from 'lucide-react';
import { useSession } from '@/hooks/use-session';
import { pageMeta } from '@/lib/page-meta';
import { listFreePicks, listPicks } from '@/lib/picks.functions';
import { PICK_KIND_KEYS, kindConfig, priceLabel, type Pick, type PickKind } from '@/lib/picks';
import { AddToTripButton } from '@/components/add-to-trip-button';
import { SaveButton } from '@/components/save-button';
import { useMemo } from 'react';

export const Route = createFileRoute('/place/$kind/$id')({
  head: () => pageMeta('Place details', 'Explore a travel recommendation, practical details and ways to add it to your trip.'),
  component: PlaceDetail,
});

function PlaceDetail() {
  const { kind: rawKind, id } = Route.useParams();
  const kind = PICK_KIND_KEYS.includes(rawKind as PickKind) ? rawKind as PickKind : null;
  const { user, ready } = useSession();
  const freeLoad = useServerFn(listFreePicks);
  const memberLoad = useServerFn(listPicks);
  const query = useQuery({
    queryKey: ['place-detail', kind, id, user?.id ?? 'visitor'],
    enabled: !!kind && ready,
    queryFn: async () => {
      if (!kind) return null;
      const publicItems = await freeLoad({ data: { kind } });
      const publicMatch = publicItems.find((item) => item.id === id);
      if (publicMatch) return publicMatch;
      if (!user) return null;
      const member = await memberLoad({ data: { kind } });
      return member.access ? member.picks.find((item) => item.id === id) ?? null : null;
    },
    staleTime: 60000,
  });
  const pick = query.data as Pick | null | undefined;
  const config = useMemo(() => kind ? kindConfig(kind) : null, [kind]);
  if (!kind) return <main className="page-container"><div className="empty-state"><h1>Place not found</h1><Link to="/travel">Back to marketplace</Link></div></main>;
  if (query.isPending) return <main className="page-container place-detail"><p role="status">Loading place details…</p></main>;
  if (query.isError) return <main className="page-container"><div className="empty-state"><h1>Could not load this place</h1><p>Please try again.</p></div></main>;
  if (!pick || !config) return <main className="page-container"><div className="empty-state"><h1>This recommendation is unavailable</h1><p>It may be private, unpublished or no longer available.</p><Link to="/travel">Explore the marketplace</Link></div></main>;
  const mapHref = pick.latitude !== null && pick.longitude !== null
    ? `https://www.openstreetmap.org/?mlat=${pick.latitude}&mlon=${pick.longitude}#map=16/${pick.latitude}/${pick.longitude}`
    : `https://www.openstreetmap.org/search?query=${encodeURIComponent([pick.address, pick.city, pick.country].filter(Boolean).join(', '))}`;
  return <main className="page-container place-detail">
    <nav className="place-detail-breadcrumb"><Link to={config.path}><ArrowLeft size={15}/> Back to {config.label}</Link><span>{pick.country} / {pick.city}</span></nav>
    <section className="place-detail-hero">
      {pick.image && <img src={pick.image} alt={pick.name} width={1200} height={760}/>}
      <div className="place-detail-hero-copy"><span className="eyebrow">{pick.category}</span><h1>{pick.name}</h1><p><MapPin size={16}/>{[pick.area, pick.city, pick.country].filter(Boolean).join(' · ')}</p></div>
    </section>
    <div className="place-detail-layout">
      <article className="place-detail-main">
        <section className="place-detail-section"><div className="eyebrow">The details</div><h2>{config.summaryLabel}</h2><p className="preserve-lines">{pick.summary || 'No description has been supplied yet.'}</p></section>
        {pick.experience && <section className="place-detail-section"><div className="eyebrow">{pick.source === 'personal' ? 'Personal experience' : 'Research notes'}</div><blockquote className={`pick-note ${pick.source}`}>{pick.experience}</blockquote></section>}
        <section className="place-detail-section"><div className="eyebrow">Practical information</div><dl className="place-detail-facts">
          <div><dt>{config.areaLabel}</dt><dd>{[pick.area, pick.city, pick.country].filter(Boolean).join(', ') || 'Not supplied'}</dd></div>
          {config.details.map((field) => pick.details[field.key] ? <div key={field.key}><dt>{field.label}</dt><dd>{pick.details[field.key]}</dd></div> : null)}
          {pick.provider && <div><dt>Recommended provider</dt><dd>{pick.provider}</dd></div>}
          {pick.address && <div><dt>Address</dt><dd>{pick.address}</dd></div>}
          {pick.verified_at && <div><dt>Last checked</dt><dd>{new Date(pick.verified_at + 'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}</dd></div>}
        </dl></section>
        <section className="place-detail-section"><div className="eyebrow">Find your way</div><h2>Location</h2><p>{[pick.address, pick.area, pick.city, pick.country].filter(Boolean).join(', ') || 'An exact address has not been supplied.'}</p><a className="text-link" href={mapHref} target="_blank" rel="noopener noreferrer">Open location map <ArrowUpRight size={15}/></a></section>
      </article>
      <aside className="place-detail-aside">
        <div className="place-detail-price"><span>Price information</span><strong>{priceLabel(pick, config.priceUnit)}</strong>{pick.rating !== null && <small><Star size={14}/> Owner rating: {pick.rating}/5</small>}</div>
        <SaveButton type={pick.kind === 'activity' ? 'activity' : 'place'} id={pick.id} name={pick.name}/>
        <AddToTripButton item={{ id: pick.id, name: pick.name, city: pick.city, country: pick.country, address: pick.address, kind: pick.kind, category: pick.category, summary: pick.summary }}/>
        {pick.booking_url && <a className="cta-button" href={pick.booking_url} target="_blank" rel="noopener noreferrer">{config.linkLabel} <ArrowUpRight size={16}/></a>}
        {pick.website && <a className="ghost-button" href={pick.website} target="_blank" rel="noopener noreferrer">Official website <ArrowUpRight size={15}/></a>}
        <p className="place-detail-disclaimer">Prices are shown as supplied and may be estimates. This page does not confirm availability or a reservation.</p>
      </aside>
    </div>
  </main>;
}
