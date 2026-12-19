import { cityResearchFor } from '@/lib/city-research';

export function CityResearchPanel({ country, city, kind }: { country: string; city: string; kind: string }) {
  const research = cityResearchFor(country, city);
  if (!research) return null;
  const items = research.items.filter((item) => item.category === kind);
  return <section className="section city-research" aria-label={`Researched ${kind} for ${city}`}>
    <div className="section-heading"><div><div className="eyebrow">GitHub research · independently curated</div><h2>{research.city}: researched recommendations</h2></div></div>
    {kind === 'overview' && <p>{research.overview}</p>}
    {items.length ? <div className="pick-grid">{items.map((item) => <article className="pick-card" key={item.name}>
      <div className="pick-tags"><span className="tag">{item.group}</span><span className="source-tag researched">Researched recommendation</span></div>
      <h3>{item.name}</h3>
      {item.area && <p className="pick-place">{item.area}</p>}
      <p>{item.summary}</p>
      <a className="text-link" href={item.source} target="_blank" rel="noopener noreferrer">Research source ↗</a>
    </article>)}</div> : <p className="quiet">City research for this section is being expanded.</p>}
    <details className="guide-links"><summary>Research sources and editorial scope</summary>
      <p>{research.overview}</p>
      <ul>{research.sources.map((source) => <li key={source.url}><a className="text-link" href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a></li>)}</ul>
      <p className="quiet">Listings are research leads, not live availability. Confirm opening status, event dates, access rules and booking details directly before visiting. No prices or ratings are invented.</p>
    </details>
  </section>;
}
