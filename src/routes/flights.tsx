import { createFileRoute, Link } from '@tanstack/react-router';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Lock } from 'lucide-react';
import { useSession } from '@/hooks/use-session';
import { AIRPORTS, airportLabel, resolveAirport } from '@/lib/airports';
import { BAG_CHOICES, cheaperWays, flightDatesProblem, flightLinks, flightSearchSchema, stopsLabel, type FlightEstimates, type FlightOffer, type FlightSearch, type FlightSource } from '@/lib/flights';
import { findFlights } from '@/lib/flights.functions';
import { getPriceAccess } from '@/lib/price-search.functions';
import { formatPrice } from '@/lib/price-search';
import { pageMeta } from '@/lib/page-meta';

type FlightUrl = { from?: string; to?: string; depart?: string; ret?: string; pax?: number; bags?: string; direct?: boolean };

export const Route = createFileRoute('/flights')({
  validateSearch: (raw: Record<string, unknown>): FlightUrl => {
    const out: FlightUrl = {};
    const str = (key: 'from' | 'to' | 'depart' | 'ret' | 'bags') => { const v = raw[key]; if (typeof v === 'string' && v) out[key] = v.slice(0, 12); };
    str('from'); str('to'); str('depart'); str('ret'); str('bags');
    const pax = Number(raw['pax']);
    if (Number.isInteger(pax) && pax > 1) out.pax = pax;
    if (raw['direct'] === true || raw['direct'] === 'true') out.direct = true;
    return out;
  },
  head: () => pageMeta('Flights', 'Search a flight once and open it on Google Flights, Skyscanner, Kayak and Momondo. Premium members also see live prices and the cheapest days to fly, with estimates clearly marked.'),
  component: Flights,
});

// The trip described by the address bar, or why it cannot be searched.
function readTrip(search: FlightUrl): { trip: FlightSearch | null; problem: string } {
  if (!search.from && !search.to && !search.depart) return { trip: null, problem: '' };
  const parsed = flightSearchSchema.safeParse({ from: search.from ?? '', to: search.to ?? '', depart: search.depart ?? '', ret: search.ret ?? '', passengers: Math.min(Math.max(search.pax ?? 1, 1), 8), bags: BAG_CHOICES.some((b) => b.value === search.bags) ? search.bags : 'none', direct: search.direct ?? false });
  if (!parsed.success) return { trip: null, problem: parsed.error.issues[0]?.message ?? 'Check the search fields.' };
  const dates = flightDatesProblem(parsed.data, new Date());
  return dates ? { trip: null, problem: dates } : { trip: parsed.data, problem: '' };
}

const longDate = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });

function Flights() {
  const search = Route.useSearch();
  const { trip, problem } = readTrip(search);
  return <main className="page-container compare flights">
    <div className="article-title"><div className="eyebrow">Flights</div><h1>Find the cheapest way to get there.</h1><p>Enter your trip once and open it on the main flight comparison sites, already filled in. Premium members also see live prices read from those sites and the cheapest days to fly. Elsewhere never makes up a flight price: every figure is marked as a live search result or as an estimate.</p></div>
    <div className="compare-box">
      <TripForm key={JSON.stringify(search)} search={search} urlProblem={problem}/>
      {trip && <Results key={JSON.stringify(trip)} trip={trip}/>}
    </div>
  </main>;
}

function TripForm({ search, urlProblem }: { search: FlightUrl; urlProblem: string }) {
  const navigate = Route.useNavigate();
  const [from, setFrom] = useState(search.from ? airportLabel(search.from) : '');
  const [to, setTo] = useState(search.to ? airportLabel(search.to) : '');
  const [oneWay, setOneWay] = useState(!!search.depart && !search.ret);
  const [depart, setDepart] = useState(search.depart ?? '');
  const [ret, setRet] = useState(search.ret ?? '');
  const [passengers, setPassengers] = useState(search.pax ?? 1);
  const [bags, setBags] = useState(search.bags ?? 'none');
  const [direct, setDirect] = useState(search.direct ?? false);
  const [problem, setProblem] = useState(urlProblem);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!oneWay && !ret) { setProblem('Choose your return date, or switch to a one-way trip.'); return; }
    const parsed = flightSearchSchema.safeParse({ from: resolveAirport(from), to: resolveAirport(to), depart, ret: oneWay ? '' : ret, passengers, bags, direct });
    if (!parsed.success) { setProblem(parsed.error.issues[0]?.message ?? 'Check the search fields.'); return; }
    const dates = flightDatesProblem(parsed.data, new Date());
    if (dates) { setProblem(dates); return; }
    setProblem('');
    const t = parsed.data;
    void navigate({ to: '.', search: { from: t.from, to: t.to, depart: t.depart, ...(t.ret ? { ret: t.ret } : {}), ...(t.passengers > 1 ? { pax: t.passengers } : {}), ...(t.bags !== 'none' ? { bags: t.bags } : {}), ...(t.direct ? { direct: true } : {}) } });
  }

  return <>
    <form className="compare-form" onSubmit={submit} noValidate>
      <div className="compare-tabs" role="group" aria-label="Trip type">
        <button type="button" className="editor-button secondary" aria-pressed={!oneWay} onClick={() => setOneWay(false)}>Return</button>
        <button type="button" className="editor-button secondary" aria-pressed={oneWay} onClick={() => setOneWay(true)}>One-way</button>
      </div>
      <div className="editor-fields">
        <label className="editor-label">From<input value={from} onChange={(e) => setFrom(e.target.value)} list="airport-list" placeholder="City or airport code" maxLength={60} autoComplete="off"/></label>
        <label className="editor-label">To<input value={to} onChange={(e) => setTo(e.target.value)} list="airport-list" placeholder="City or airport code" maxLength={60} autoComplete="off"/></label>
        <label className="editor-label">Departure<input type="date" value={depart} onChange={(e) => setDepart(e.target.value)}/></label>
        {!oneWay && <label className="editor-label">Return<input type="date" value={ret} min={depart || undefined} onChange={(e) => setRet(e.target.value)}/></label>}
        <label className="editor-label">Passengers<select value={passengers} onChange={(e) => setPassengers(Number(e.target.value))}>{[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
        <label className="editor-label">Baggage<select value={bags} onChange={(e) => setBags(e.target.value)}>{BAG_CHOICES.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}</select></label>
      </div>
      <datalist id="airport-list">{AIRPORTS.map((a) => <option key={a.code} value={`${a.city} (${a.code})`}>{a.country}</option>)}</datalist>
      <label className="compare-tick flight-direct"><input type="checkbox" checked={direct} onChange={(e) => setDirect(e.target.checked)}/>Direct flights only</label>
      <button className="editor-button">Show flight options</button>
    </form>
    {problem && <p role="alert" className="editor-error compare-note">{problem}</p>}
  </>;
}

function Results({ trip }: { trip: FlightSearch }) {
  const { user, ready } = useSession();
  const loadAccess = useServerFn(getPriceAccess);
  const access = useQuery({ queryKey: ['price-access', user?.id ?? ''], queryFn: () => loadAccess(), enabled: ready && !!user, staleTime: 60000 });
  const checking = !ready || (!!user && access.isPending);
  const search = useServerFn(findFlights);
  const run = useMutation({ mutationFn: search });
  const result = run.data;
  const route = `${airportLabel(trip.from)} to ${airportLabel(trip.to)}`;
  const when = trip.ret ? `${longDate(trip.depart)} – ${longDate(trip.ret)}` : `${longDate(trip.depart)}, one-way`;
  const found = (result?.sources ?? []).some((s) => s.offers.length > 0);

  return <div className="flight-results">
    <p className="flight-trip" role="status"><strong>{route}</strong> · {when} · {trip.passengers === 1 ? '1 passenger' : `${trip.passengers} passengers`}{trip.direct && ' · direct only'}{trip.bags !== 'none' && ` · ${trip.bags} bag`}</p>

    <section className="compare-source" aria-labelledby="flight-links-title">
      <h2 id="flight-links-title">Compare on booking sites</h2>
      <p>Each link opens that site already searched for this trip, so you see its current prices there. No prices are shown on this list.</p>
      <ul className="compare-offers">{flightLinks(trip).map((link) => <li key={link.id}>
        <a href={link.url} target="_blank" rel="noopener noreferrer"><span className="offer-name"><strong>{link.site}</strong>{link.note && <span className="offer-note">{link.note}</span>}</span><span className="flight-open">Open search<ArrowUpRight size={15}/></span></a>
      </li>)}</ul>
    </section>

    <section className="compare-source" aria-labelledby="flight-live-title">
      <h2 id="flight-live-title">Live prices for your dates</h2>
      {access.data?.allowed ? <>
        <p>Kayak and Skyscanner are read for exactly this trip at the moment you press the button. It usually takes up to half a minute.</p>
        <button type="button" className="editor-button flight-run" disabled={run.isPending} onClick={() => run.mutate({ data: trip })}>{run.isPending ? 'Reading live prices…' : result ? 'Read live prices again' : 'Read live prices'}</button>
        {run.isPending && <p role="status">Reading prices on each site now…</p>}
        {run.isError && <p role="alert" className="editor-error">The search could not be run right now. Please try again in a moment.</p>}
        {result?.error && <p role="alert" className="editor-error">{result.error}</p>}
        {result && !result.allowed && <p role="alert" className="editor-error">Your membership is no longer active. <Link to="/membership" className="text-link">See membership</Link></p>}
        {result?.allowed && !result.error && <>
          <p>{found ? 'These prices were on each site when it was read. Fares change quickly and can sell out, so confirm the final price, bags and times on the site before you pay.' : 'No prices could be read this time. Use the booking-site links above to see them.'}</p>
          {result.sources.map((source) => <LiveSource key={source.id} source={source} trip={trip}/>)}
        </>}
      </> : <div className="flight-locked">
        <div className="eyebrow"><Lock size={14}/>Premium</div>
        <p>Premium members see the prices found on Kayak and Skyscanner for their exact dates here, with airline, times, duration and stops — plus the cheapest days to fly that month.</p>
        {checking ? <p role="status">Checking your membership…</p> : access.isError ? <p role="alert" className="editor-error">Your membership could not be checked. Please reload the page.</p> : <Link to="/membership" className="editor-button">Go Premium — from €9.99 a month <ArrowUpRight size={15}/></Link>}
      </div>}
    </section>

    <section aria-labelledby="flight-cheaper-title">
      <h2 id="flight-cheaper-title" className="flight-section-title">Cheapest ways to get there</h2>
      <div className="flight-ways">{cheaperWays(trip).map((way) => <article key={way.id} className="compare-source">
        <h3>{way.title}</h3><p>{way.text}</p>
        <ul className="flight-way-links">{way.links.map((link) => <li key={link.url}><a className="text-link" href={link.url} target="_blank" rel="noopener noreferrer">{link.label}<ArrowUpRight size={14}/></a></li>)}</ul>
        {way.id === 'dates' && result?.allowed && result.estimates && <Estimates estimates={result.estimates} trip={trip}/>}
      </article>)}</div>
    </section>
  </div>;
}

function LiveSource({ source, trip }: { source: FlightSource; trip: FlightSearch }) {
  const time = new Date(source.readAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return <section className="flight-source" aria-label={`Live prices on ${source.site}`}>
    <div className="compare-source-head"><h3>{source.site}</h3><a className="text-link" href={source.link} target="_blank" rel="noopener noreferrer">Open site <ArrowUpRight size={14}/></a></div>
    {source.failed ? <p>Prices on this site could not be read just now. Open the site to see them.</p>
      : source.offers.length === 0 ? <p>No prices were found on this site for this trip.</p>
      : <>
        <p><span className="tag vivid">Live search result</span> Read from {source.site} at {time}.{trip.bags !== 'none' && (source.bagsFiltered ? ` Only fares that include your ${trip.bags} bag.` : ` These fares may not include your ${trip.bags} bag — check on the site.`)}</p>
        <ul className="compare-offers">{source.offers.map((offer, index) => <li key={index}><a href={source.link} target="_blank" rel="noopener noreferrer"><FlightRow offer={offer}/></a></li>)}</ul>
      </>}
  </section>;
}

function FlightRow({ offer }: { offer: FlightOffer }) {
  const times = [offer.outbound && `Out ${offer.outbound}`, offer.inbound && `Back ${offer.inbound}`].filter(Boolean).join(' · ');
  const facts = [offer.duration, stopsLabel(offer.stops), offer.stopover && `via ${offer.stopover}`, offer.baggage].filter(Boolean).join(' · ');
  return <>
    <span className="offer-name"><strong>{offer.airline}</strong>{times && <span className="offer-note">{times}</span>}{facts && <span className="offer-note">{facts}</span>}</span>
    <span className="flight-price"><span className="offer-price">{formatPrice(offer)}<ArrowUpRight size={15}/></span>{offer.note && <span className="offer-note">{offer.note}</span>}</span>
  </>;
}

function Estimates({ estimates, trip }: { estimates: FlightEstimates; trip: FlightSearch }) {
  const month = new Date(`${estimates.month}-01T00:00:00Z`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  if (estimates.failed || estimates.days.length === 0) return <p className="flight-estimates">Estimated prices for other days in {month} could not be read just now. <a className="text-link" href={estimates.link} target="_blank" rel="noopener noreferrer">Open the month on {estimates.site}<ArrowUpRight size={14}/></a></p>;
  return <div className="flight-estimates">
    <h4>Cheapest days to fly out in {month}</h4>
    <p><span className="tag">Estimate</span> {estimates.site}’s lowest recent fare per traveller for each departure day. These are not live prices and may no longer be available{trip.ret ? ', and the day you fly back changes the total' : ''} — open a day to check it.</p>
    <ul className="compare-offers">{estimates.days.map((day) => <li key={day.date}><a href={day.url} target="_blank" rel="noopener noreferrer">
      <span className="offer-name">{longDate(day.date)}{day.date === trip.depart && <span className="offer-note">Your departure day</span>}</span>
      <span className="flight-price"><span className="offer-price">from {formatPrice({ price: day.price, currency: estimates.currency })}<ArrowUpRight size={15}/></span><span className="offer-note">Estimate</span></span>
    </a></li>)}</ul>
  </div>;
}
