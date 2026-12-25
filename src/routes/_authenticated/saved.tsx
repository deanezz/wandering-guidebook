import { createFileRoute, Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { ArrowUpRight, Heart } from 'lucide-react';
import { savedDetailsOptions } from '@/lib/post-queries';
import { KIND_TAB, kindConfig } from '@/lib/picks';
import { SaveButton } from '@/components/save-button';
import { AddToTripButton } from '@/components/add-to-trip-button';
import { pageMeta } from '@/lib/page-meta';
import { LoadError, MissingStory } from '@/components/route-feedback';

export const Route = createFileRoute('/_authenticated/saved')({ loader: ({ context }) => context.queryClient.ensureQueryData(savedDetailsOptions()), head: () => ({ meta: [...pageMeta('Saved', 'Your saved destinations and recommendations.').meta, { name: 'robots', content: 'noindex' }] }), component: Saved, errorComponent: LoadError, notFoundComponent: MissingStory });

function Saved() {
  const { data } = useSuspenseQuery(savedDetailsOptions());
  const empty = !data.destinations.length && !data.recommendations.length;
  return <main className="page-container">
    <section className="collection-intro"><div className="eyebrow"><Heart size={14}/>Your account</div><h1>Saved</h1><p>The destinations and recommendations you saved, in one place.</p></section>
    {empty ? <div className="empty-state"><h2>Nothing saved yet</h2><p>Tap Save on a destination or a recommendation to keep it here.</p><Link to="/destinations" className="light-button">Explore destinations</Link></div> : <>
      <section className="section"><div className="section-heading"><div><div className="eyebrow">{data.destinations.length} saved</div><h2>Destinations</h2></div></div>
        {data.destinations.length ? <ul className="saved-list">{data.destinations.map((d) => <li key={d.id}><Link to="/destinations/$country/$destination" params={{ country: d.country, destination: d.slug }}><strong>{d.name}</strong><small>{d.countryName}</small></Link><span className="saved-list-actions"><AddToTripButton item={{ id: d.id, name: d.name, city: d.name, country: d.country, kind: 'activity', category: 'Destination' }}/><SaveButton type="destination" id={d.id} name={d.name}/></span></li>)}</ul> : <p className="quiet">No saved destinations yet.</p>}
      </section>
      <section className="section"><div className="section-heading"><div><div className="eyebrow">{data.recommendations.length} saved</div><h2>Recommendations</h2></div></div>
        {data.recommendations.length ? <ul className="saved-list">{data.recommendations.map((r) => <li key={r.id}>{r.country && r.destination ? <Link to="/destinations/$country/$destination" params={{ country: r.country, destination: r.destination }} search={{ tab: KIND_TAB[r.kind] }}><strong>{r.name}</strong><small>{kindConfig(r.kind).label} · {r.city} <ArrowUpRight size={12}/></small></Link> : <span><strong>{r.name}</strong><small>{kindConfig(r.kind).label}</small></span>}<span className="saved-list-actions"><AddToTripButton item={{ id: r.id, name: r.name, city: r.city, country: r.country, kind: r.kind, category: kindConfig(r.kind).label }}/><SaveButton type={r.type} id={r.id} name={r.name}/></span></li>)}</ul> : <p className="quiet">No saved recommendations yet. Premium recommendations appear here while your membership is active.</p>}
      </section>
    </>}
  </main>;
}
