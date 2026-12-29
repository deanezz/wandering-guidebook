import { createFileRoute, Link } from '@tanstack/react-router';
import { useMutation } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState, type FormEvent } from 'react';
import { AIRPORTS, airportLabel, resolveAirport } from '@/lib/airports';
import { BAG_CHOICES, flightDatesProblem, flightSearchSchema, isFlightOfferExpired, stopsLabel, type FlightOffer, type FlightSearch, type FlightSource } from '@/lib/flights';
import { findFlights } from '@/lib/flights.functions';
import { formatPrice } from '@/lib/price-search';
import { pageMeta } from '@/lib/page-meta';
import { FlightTrackerPanel } from '@/components/flight-tracker-panel';
import { useSession } from '@/hooks/use-session';

type FlightUrl = { from?: string; to?: string; depart?: string; ret?: string; pax?: number; bags?: string; direct?: boolean; tracker?: boolean };

export const Route = createFileRoute('/flights')({
  validateSearch: (raw: Record<string, unknown>): FlightUrl => {
    const out: FlightUrl = {};
    const str = (key: 'from' | 'to' | 'depart' | 'ret' | 'bags') => { const v = raw[key]; if (typeof v === 'string' && v) out[key] = v.slice(0, 12); };
    str('from'); str('to'); str('depart'); str('ret'); str('bags');
    const pax = Number(raw['pax']);
    if (Number.isInteger(pax) && pax > 1) out.pax = pax;
    if (raw['direct'] === true || raw['direct'] === 'true') out.direct = true;
    if (raw['tracker'] === true || raw['tracker'] === 'true') out.tracker = true;
    return out;
  },
  head: () => pageMeta('Flights', 'Search live airline flight offers with Duffel.'),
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
  return <main className={search.tracker ? "page-container compare flights flight-tracker-page" : "page-container compare flights"}>
    <div className="article-title"><div className="eyebrow">Flights</div><h1>{search.tracker ? 'Follow your flight.' : 'Find the cheapest way to get there.'}</h1><p>{search.tracker ? 'Check live operational updates from FlightAware.' : 'Search current flight offers from airlines through Duffel. Prices and availability can change until confirmed.'}</p></div>
    <p className="compare-note">{search.tracker ? <Link to="/flights">Search flight offers <span aria-hidden="true">→</span></Link> : <Link to="/flights" search={{ tracker: true }}>Track an existing flight <span aria-hidden="true">→</span></Link>}</p>
    {search.tracker ? <FlightTrackerPanel /> : <div className="compare-box">
      <TripForm key={JSON.stringify(search)} search={search} urlProblem={problem}/>
      {trip && <Results key={JSON.stringify(trip)} trip={trip}/>}
    </div>}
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
        <AirportPicker label="From" value={from} onChange={setFrom} placeholder="Search departure airport" />
        <AirportPicker label="To" value={to} onChange={setTo} placeholder="Search destination airport" />
        <label className="editor-label">Departure<input type="date" value={depart} onChange={(e) => setDepart(e.target.value)}/></label>
        {!oneWay && <label className="editor-label">Return<input type="date" value={ret} min={depart || undefined} onChange={(e) => setRet(e.target.value)}/></label>}
        <label className="editor-label">Passengers<select value={passengers} onChange={(e) => setPassengers(Number(e.target.value))}>{[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
        <label className="editor-label">Baggage<select value={bags} onChange={(e) => setBags(e.target.value)}>{BAG_CHOICES.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}</select></label>
      </div>
      <label className="compare-tick flight-direct"><input type="checkbox" checked={direct} onChange={(e) => setDirect(e.target.checked)}/>Direct flights only</label>
      <button className="editor-button">Show flight options</button>
    </form>
    {problem && <p role="alert" className="editor-error compare-note">{problem}</p>}
  </>;
}


function AirportPicker({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (value: string) => void; placeholder: string }) {
  const [open, setOpen] = useState(false);
  const normalized = value.toLowerCase().trim();
  const matches = AIRPORTS.filter((airport) => {
    if (!normalized) return true;
    return [airport.city, airport.code, airport.country].some((part) =>
      part.toLowerCase().includes(normalized),
    );
  }).slice(0, 80);

  return <div className="editor-label airport-picker">
    <span>{label}</span>
    <input
      role="combobox"
      aria-autocomplete="list"
      aria-expanded={open}
      aria-controls={`airport-options-${label.toLowerCase()}`}
      aria-label={label}
      value={value}
      onFocus={() => setOpen(true)}
      onChange={(event) => { onChange(event.target.value); setOpen(true); }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setOpen(false);
        if (event.key === 'Enter' && open && matches.length) {
          event.preventDefault();
          const first = matches[0];
          if (first) { onChange(`${first.city} (${first.code})`); setOpen(false); }
        }
      }}
      placeholder={placeholder}
      maxLength={60}
      autoComplete="off"
    />
    {open && <div className="airport-picker-menu" id={`airport-options-${label.toLowerCase()}`} role="listbox" aria-label={`${label} airports`}>
      {matches.length ? matches.map((airport) => <button
        type="button"
        role="option"
        aria-selected={value === `${airport.city} (${airport.code})`}
        className="airport-picker-option"
        key={airport.code}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => { onChange(`${airport.city} (${airport.code})`); setOpen(false); }}
      >
        <span className="airport-picker-main"><strong>{airport.city}</strong><small>{airport.country}</small></span>
        <span className="airport-picker-code">{airport.code}</span>
      </button>) : <p className="airport-picker-empty">No matching airports. You can enter a 3-letter airport code.</p>}
    </div>}
  </div>;
}

function Results({ trip }: { trip: FlightSearch }) {
  const search = useServerFn(findFlights);
  const run = useMutation({ mutationFn: search });
  const { user, ready } = useSession();
  const result = run.data;
  const route = `${airportLabel(trip.from)} to ${airportLabel(trip.to)}`;
  const when = trip.ret ? `${longDate(trip.depart)} – ${longDate(trip.ret)}` : `${longDate(trip.depart)}, one-way`;
  const found = (result?.sources ?? []).some((s) => s.offers.length > 0);

  return <div className="flight-results">
    <p className="flight-trip" role="status"><strong>{route}</strong> · {when} · {trip.passengers === 1 ? '1 passenger' : `${trip.passengers} passengers`}{trip.direct && ' · direct only'}{trip.bags !== 'none' && ` · ${trip.bags} bag`}</p>
    <section className="compare-source" aria-labelledby="flight-live-title">
      <h2 id="flight-live-title">Live prices for your dates</h2>
      <p>Search airline offers through Duffel for these exact dates and passengers. Free with an Elsewhere account; no paid membership is required.</p>
      {!ready ? <p role="status">Checking your sign-in…</p> : !user ? <p className="compare-note">Sign in to search live flight prices. <Link to="/auth" search={{ next: 'flights' }} className="text-link">Sign in to continue</Link></p>
        : <button type="button" className="editor-button flight-run" disabled={run.isPending} onClick={() => run.mutate({ data: trip })}>{run.isPending ? 'Searching Duffel…' : result ? 'Search again' : 'Search flights'}</button>}
      {run.isPending && <p role="status">Searching airlines through Duffel…</p>}
      {run.isError && <p role="alert" className="editor-error">The search could not be run. Check that you are still signed in, then try again.</p>}
      {result?.error && <p role="alert" className="editor-error">{result.error}</p>}
      {result?.allowed && !result.error && <>
        <p>{found ? 'These are live airline offers returned by Duffel. Prices and availability can change; the fare is not reserved until a booking is completed. Bag allowances are shown when the airline supplies them.' : 'Duffel returned no offers for this trip. Try different dates or airports.'}</p>
        {result.sources.map((source) => <LiveSource key={source.id} source={source} trip={trip}/>)}
      </>}
    </section>
  </div>;
}

function LiveSource({ source, trip }: { source: FlightSource; trip: FlightSearch }) {
  const time = new Date(source.readAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const currentOffers = source.offers.filter((offer) => !isFlightOfferExpired(offer));
  const expiredCount = source.offers.length - currentOffers.length;
  return <section className="flight-source" aria-label={`Flight offers from ${source.site}`}>
    <div className="compare-source-head"><h3>{source.site}</h3></div>
    {source.failed ? <p>Flight offers could not be retrieved just now. Please try again.</p>
      : currentOffers.length === 0 ? <p>{expiredCount ? 'The returned offers have expired. Search again for current prices.' : 'No offers were returned for this trip. Try different dates or airports.'}</p>
      : <>
        <p><span className="tag vivid">{source.environment === 'test' ? 'Sandbox test data' : 'Live supplier response'}</span> Retrieved from {source.site} at {time} UTC. Prices and availability can change and are not reserved. {trip.bags !== 'none' && (source.bagsFiltered ? `Only fares that include your ${trip.bags} bag.` : `These fares may not include your ${trip.bags} bag — check the allowance before booking.`)}</p>
        {expiredCount > 0 && <p className="compare-note">{expiredCount} expired offer{expiredCount === 1 ? '' : 's'} hidden.</p>}
        <ul className="compare-offers">{currentOffers.map((offer, index) => <li key={offer.id ?? index}><FlightRow offer={offer}/></li>)}</ul>
      </>}
  </section>;
}

function FlightRow({ offer }: { offer: FlightOffer }) {
  const times = [offer.outbound && `Out ${offer.outbound}`, offer.inbound && `Back ${offer.inbound}`].filter(Boolean).join(' · ');
  const facts = [offer.duration, stopsLabel(offer.stops), offer.stopover && `via ${offer.stopover}`, offer.baggage].filter(Boolean).join(' · ');
  return <>
    <span className="offer-name"><strong>{offer.airline}</strong>{times && <span className="offer-note">{times}</span>}{facts && <span className="offer-note">{facts}</span>}</span>
    <span className="flight-price"><span className="offer-price">{formatPrice(offer)}</span>{offer.note && <span className="offer-note">{offer.note}</span>}</span>
  </>;
}

