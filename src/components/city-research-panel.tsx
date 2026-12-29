import { useSuspenseQuery } from '@tanstack/react-query';
import { destinationResearchOptions } from '@/lib/post-queries';
import { cityResearchFor } from '@/lib/city-research';
import { cityTransportResearchFor } from '@/lib/city-transport-research';

export function CityResearchPanel({ destinationId, country, city, kind }: { destinationId: string; country: string; city: string; kind: string }) {
  const { data: destinationResearch } = useSuspenseQuery(destinationResearchOptions(destinationId));
  const researchedEntries = destinationResearch.entries.filter((entry) => entry.category === kind);
  const research = cityResearchFor(country, city);
  const cityTransport = cityTransportResearchFor(country, city);
  const transport = kind === 'transport' ? cityTransport : undefined;
  const categoryHasTransportFacts = (kind === 'transport' && !!transport) || (kind === 'city_pass' && !!cityTransport?.passes.length) || (kind === 'taxi' && !!(cityTransport?.taxis.length || cityTransport?.rideHailing.length));
  const items = research?.items.filter((item) => item.category === kind) ?? [];

  return <section className="section city-research" aria-label={`Researched ${kind} for ${city}`}>
    <div className="section-heading"><div><div className="eyebrow">Independently sourced destination research</div><h2>{city}: researched recommendations</h2></div></div>
    {kind === 'overview' && research && <p>{research.overview}</p>}
    {(items.length > 0 || researchedEntries.length > 0) ? <>{researchedEntries.length > 0 && <div className="pick-grid">{researchedEntries.map((entry) => { const price = entry.price_min === null && entry.price_max === null ? '' : `${entry.currency ?? ''} ${entry.price_min ?? entry.price_max}${entry.price_max !== null && entry.price_max !== entry.price_min ? `–${entry.price_max}` : ''}${entry.price_unit ? ` / ${entry.price_unit}` : ''}`.trim(); return <article className="pick-card" key={entry.id}><div className="pick-tags"><span className="tag">{entry.subtype || entry.category}</span><span className="source-tag researched">{entry.confidence === 'verified' ? 'Source-verified' : entry.confidence === 'estimate' ? 'Estimate' : 'Community report'}</span></div><h3>{entry.title}</h3>{entry.area && <p className="pick-place">{entry.area}</p>}<p>{entry.summary}</p>{entry.details && <p>{entry.details}</p>}{price && <strong>{price}</strong>}<p className="quiet">Checked: {entry.checked_at}{entry.valid_until ? ` · Valid through ${entry.valid_until}` : ''}{entry.price_context ? ` · ${entry.price_context}` : ''}</p><ul>{entry.sources.map((source) => <li key={source.id}><a className="text-link" href={source.url} target="_blank" rel="noopener noreferrer">{source.label} ({source.source_type}) ↗</a></li>)}</ul></article>;})}</div>}{items.length > 0 && <div className="pick-grid">{items.map((item) => <article className="pick-card" key={item.name}>
      <div className="pick-tags"><span className="tag">{item.group}</span><span className="source-tag researched">Researched recommendation</span></div>
      <h3>{item.name}</h3>
      {item.area && <p className="pick-place">{item.area}</p>}
      <p>{item.summary}</p>
      <a className="text-link" href={item.source} target="_blank" rel="noopener noreferrer">Research source ↗</a>
    </article>)}</div>}</> : kind !== 'overview' && !categoryHasTransportFacts && <p className="quiet">{destinationResearch.available ? 'No independently sourced city-level entries are published for this category yet. Recommendations will appear here only after their details have been checked against sources.' : 'The destination research database is not connected yet. Apply migration 0017 to enable published research records for every city.'}</p>}

    {transport && <div className="city-transport-detail">
      <p>{transport.summary}</p>
      <p className="quiet">Transport facts and prices last checked: <strong>{transport.verifiedAt}</strong>. Fares are adult reference prices unless stated otherwise.</p>
      <section className="section">
        <h3>Public transport and other ways to move</h3>
        <div className="pick-grid">{transport.modes.map((item) => <article className="pick-card" key={item.label}>
          <h4>{item.label}</h4><p>{item.detail}</p>
          <a className="text-link" href={item.sourceUrl} target="_blank" rel="noopener noreferrer">{item.sourceLabel} ↗</a>
        </article>)}</div>
      </section>
      <section className="section">
        <h3>Single fares and ticket prices</h3>
        <div className="pick-grid">{transport.fares.map((item) => <article className="pick-card" key={item.label}>
          <div className="pick-tags"><span className="source-tag researched">Verified fare</span></div>
          <h4>{item.label}</h4><strong>{item.amount}</strong><p>{item.detail}</p>
          <a className="text-link" href={item.sourceUrl} target="_blank" rel="noopener noreferrer">{item.sourceLabel} ↗</a>
        </article>)}</div>
      </section>
      <section className="section">
        <h3>Day passes and city cards</h3>
        <div className="pick-grid">{transport.passes.map((item) => <article className="pick-card" key={item.label}>
          <div className="pick-tags"><span className="source-tag researched">Pass / card</span></div>
          <h4>{item.label}</h4><strong>{item.amount}</strong><p>{item.detail}</p>
          <a className="text-link" href={item.sourceUrl} target="_blank" rel="noopener noreferrer">{item.sourceLabel} ↗</a>
        </article>)}</div>
      </section>
      <section className="section">
        <h3>Taxis and ride-hailing</h3>
        <div className="pick-grid">{transport.taxis.map((item) => <article className="pick-card" key={item.label}>
          <h4>{item.label}</h4>{item.amount && <strong>{item.amount}</strong>}<p>{item.detail}</p>
          <a className="text-link" href={item.sourceUrl} target="_blank" rel="noopener noreferrer">{item.sourceLabel} ↗</a>
        </article>)}
        {transport.rideHailing.map((item) => <article className="pick-card" key={item.label}>
          <h4>{item.label}</h4>{'amount' in item && item.amount && <strong>{item.amount}</strong>}<p>{item.detail}</p>
          <a className="text-link" href={item.sourceUrl} target="_blank" rel="noopener noreferrer">{item.sourceLabel} ↗</a>
        </article>)}</div>
      </section>
      <p className="quiet">{transport.caveat} Always check live service notices and the fare shown by the operator before departure.</p>
    </div>}

    {kind === 'city_pass' && cityTransport && <section className="section city-transport-detail"><p>{cityTransport.summary}</p><h3>Day passes and city cards</h3><div className="pick-grid">{cityTransport.passes.map((item) => <article className="pick-card" key={item.label}><h4>{item.label}</h4><strong>{item.amount}</strong><p>{item.detail}</p><a className="text-link" href={item.sourceUrl} target="_blank" rel="noopener noreferrer">{item.sourceLabel} ↗</a></article>)}</div></section>}
    {kind === 'taxi' && cityTransport && <section className="section city-transport-detail"><p>{cityTransport.summary}</p><h3>Licensed taxis and ride-hailing</h3><div className="pick-grid">{[...cityTransport.taxis, ...cityTransport.rideHailing].map((item) => <article className="pick-card" key={item.label}><h4>{item.label}</h4>{item.amount && <strong>{item.amount}</strong>}<p>{item.detail}</p><a className="text-link" href={item.sourceUrl} target="_blank" rel="noopener noreferrer">{item.sourceLabel} ↗</a></article>)}</div><p className="quiet">{cityTransport.caveat}</p></section>}
    {!research && !categoryHasTransportFacts && researchedEntries.length === 0 && <p className="quiet">No independently sourced city research has been published for this destination yet. This is a research gap, not a recommendation.</p>}
    {research && <details className="guide-links"><summary>Research sources and editorial scope</summary>
      <p>{research.overview}</p>
      <ul>{research.sources.map((source) => <li key={source.url}><a className="text-link" href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a></li>)}</ul>
      <p className="quiet">Listings are research leads, not live availability. Confirm operating status, event dates, access rules and booking details directly before visiting. Prices and ratings are not inferred.</p>
    </details>}
  </section>;
}
