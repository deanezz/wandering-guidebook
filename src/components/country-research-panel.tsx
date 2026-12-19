import { COUNTRY_RESEARCH } from '@/lib/country-research';

export function CountryResearchPanel({ country }: { country: string }) {
  const research = COUNTRY_RESEARCH.find((item) => item.country.toLowerCase() === country.toLowerCase());
  if (!research) return null;
  return <section className="section city-research" aria-label={`Research guide for ${country}`}>
    <div className="section-heading"><div><div className="eyebrow">GitHub research · country guide</div><h2>Plan your trip around the country</h2></div></div>
    <p>{research.overview}</p>
    <div className="country-facts">
      <article><h3>Best time to visit</h3><p>{research.bestTime}</p></article>
      <article><h3>Practical travel notes</h3><ul>{research.practical.map((note) => <li key={note}>{note}</li>)}</ul></article>
    </div>
    <div className="section-heading"><div><div className="eyebrow">{research.cities.length} city starting points</div><h2>City-by-city planning</h2></div></div>
    <div className="pick-grid">{research.cities.map((city) => <article className="pick-card" key={city.name}>
      <div className="pick-tags"><span className="tag">City guide</span></div><h3>{city.name}</h3><p>{city.focus}</p><p>{city.planning}</p>
    </article>)}</div>
    <details className="guide-links"><summary>Official research sources</summary>
      <ul>{research.sources.map((source) => <li key={source.url}><a className="text-link" href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a></li>)}</ul>
      <p className="quiet">Editorial orientation, not first-hand reporting. Check current entry rules, schedules, access, safety notices and prices with official providers before booking.</p>
    </details>
  </section>;
}
