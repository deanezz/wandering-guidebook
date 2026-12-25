import { createFileRoute, Link } from '@tanstack/react-router';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Lock } from 'lucide-react';
import { comparePrices, getPriceAccess } from '@/lib/price-search.functions';
import { formatPrice, priceSearchSchema, stayDatesProblem, type PriceSource } from '@/lib/price-search';
import { pageMeta } from '@/lib/page-meta';

export const Route = createFileRoute('/compare')({
  head: () => pageMeta('Compare prices', 'Compare stays and tickets across booking sites before you book.'),
  component: Compare,
});

function Compare() {
  const loadAccess = useServerFn(getPriceAccess);
  const access = useQuery({ queryKey: ['price-access'], queryFn: () => loadAccess(), staleTime: 60000 });
  return <main className="page-container compare">
    <div className="article-title"><div className="eyebrow">Free while you travel</div><h1>Compare prices before you book.</h1><p>Enter a place and your dates, and see the prices found on Booking.com, Airbnb and Hostelworld side by side — or look up tickets for experiences, parties and festivals, with a link to each seller.</p></div>
    {access.data?.allowed ? <Finder/> : <aside className="member-panel locked" aria-label="Free price comparison">
      <div className="eyebrow"><Lock size={14}/>Sign in required</div><h2>Compare prices for free</h2>
      <p>Sign in to use price comparisons. No paid membership is required.</p>
      {access.isPending ? <p role="status">Loading…</p> : access.isError ? <p role="alert" className="editor-error">Your access could not be checked. Please reload the page.</p> : <Link to="/auth" search={{ next: "account" }} className="editor-button">Sign in <ArrowUpRight size={15}/></Link>}
    </aside>}
  </main>;
}

function Finder() {
  const search = useServerFn(comparePrices);
  const [kind, setKind] = useState<'stays' | 'tickets'>('stays');
  const [place, setPlace] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(2);
  const [rooms, setRooms] = useState(1);
  const [what, setWhat] = useState('');
  const [date, setDate] = useState('');
  const [problem, setProblem] = useState('');
  const run = useMutation({ mutationFn: search });
  const result = run.data;
  const sources = result?.sources ?? [];
  const found = sources.some((s) => s.offers.length > 0);

  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = priceSearchSchema.safeParse(kind === 'stays' ? { kind, place, checkIn, checkOut, guests, rooms } : { kind, place, what, date });
    if (!parsed.success) { setProblem(parsed.error.issues[0]?.message ?? 'Check the search fields.'); return; }
    const dates = parsed.data.kind === 'stays' ? stayDatesProblem(parsed.data, new Date()) : '';
    if (dates) { setProblem(dates); return; }
    setProblem('');
    run.mutate({ data: parsed.data });
  }
  function choose(next: 'stays' | 'tickets') { setKind(next); setProblem(''); run.reset(); }

  return <div className="compare-box">
    <div className="compare-tabs" role="group" aria-label="What to compare">
      <button type="button" className="editor-button secondary" aria-pressed={kind === 'stays'} onClick={() => choose('stays')}>Places to stay</button>
      <button type="button" className="editor-button secondary" aria-pressed={kind === 'tickets'} onClick={() => choose('tickets')}>Tickets & experiences</button>
    </div>
    <form className="compare-form" onSubmit={submit} noValidate>
      {kind === 'stays' ? <div className="editor-fields">
        <label className="editor-label">Place<input value={place} onChange={(e) => setPlace(e.target.value)} placeholder="Lisbon" maxLength={80} autoComplete="off"/></label>
        <label className="editor-label">Arrival<input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)}/></label>
        <label className="editor-label">Departure<input type="date" value={checkOut} min={checkIn || undefined} onChange={(e) => setCheckOut(e.target.value)}/></label>
        <label className="editor-label">Guests<select value={guests} onChange={(e) => setGuests(Number(e.target.value))}>{[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
        <label className="editor-label">Rooms<select value={rooms} onChange={(e) => setRooms(Number(e.target.value))}>{[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
      </div> : <div className="editor-fields">
        <label className="editor-label">What are you looking for?<input value={what} onChange={(e) => setWhat(e.target.value)} placeholder="Fado show, boat party, festival name…" maxLength={80} autoComplete="off"/></label>
        <label className="editor-label">Place<input value={place} onChange={(e) => setPlace(e.target.value)} placeholder="Lisbon" maxLength={80} autoComplete="off"/></label>
        <label className="editor-label">Date (optional)<input type="date" value={date} onChange={(e) => setDate(e.target.value)}/></label>
      </div>}
      <button className="editor-button" disabled={run.isPending}>{run.isPending ? 'Searching…' : 'Compare prices'}</button>
    </form>
    {problem && <p role="alert" className="editor-error compare-note">{problem}</p>}
    {run.isPending && <p role="status" className="compare-note">Looking up prices on each site. This usually takes up to half a minute.</p>}
    {run.isError && <p role="alert" className="editor-error compare-note">The search could not be run right now. Please try again in a moment.</p>}
    {result?.error && <p role="alert" className="editor-error compare-note">{result.error}</p>}
    {result && !result.allowed && <p role="alert" className="editor-error compare-note">Your sign-in session may have expired. <Link to="/auth" search={{ next: "account" }} className="text-link">Sign in again</Link></p>}
    {result?.allowed && !result.error && <>
      <p className="compare-note">{found ? 'Prices were read from each site a moment ago and can change. Check what each price covers, and confirm the final price on the seller’s page before you pay.' : sources.length ? 'No prices could be read this time. You can still open each site below.' : 'No sellers were found for that search. Try a more specific name or place.'}</p>
      <div className="compare-results">{sources.map((s) => <SourceCard key={s.id} source={s} stays={kind === 'stays'}/>)}</div>
    </>}
  </div>;
}

function SourceCard({ source, stays }: { source: PriceSource; stays: boolean }) {
  return <section className="compare-source" aria-label={`Prices on ${source.site}`}>
    <div className="compare-source-head"><h2>{source.site}</h2>{source.link && <a className="text-link" href={source.link} target="_blank" rel="noopener noreferrer">Open site <ArrowUpRight size={14}/></a>}</div>
    {source.status === 'not_configured' ? <p>This supplier is not connected yet. No live supplier results are available from it.</p>
      : source.failed ? <p>{source.id === 'duffel-stays' ? 'Supplier hotel search is unavailable right now. Try again later or open another seller.' : 'Prices on this site could not be read just now. Open the seller to check directly.'}</p>
      : source.offers.length === 0 ? <p>No prices were found on this site for your search.</p>
      : <p>{source.priceBasis === 'supplier_quote' ? 'Supplier quote returned for your search. Recheck price and availability before booking.' : source.priceBasis === 'from_price' ? 'Advertised from-price only; confirm the selected date and final price with the seller.' : 'Observed listing prices from this page, not verified inventory or a guaranteed offer.'} {source.readAt ? `Checked ${new Date(source.readAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.` : ''}</p>}
    {source.offers.length > 0 && <ul className="compare-offers">{source.offers.map((offer, index) => <li key={`${offer.name}-${index}`}>
      {offer.url ? <a href={offer.url} target="_blank" rel="noopener noreferrer"><span className="offer-name">{offer.name}{offer.note && <span className="offer-note">{offer.note}</span>}</span><span className="offer-price">{formatPrice(offer)}<ArrowUpRight size={15}/></span></a> : <div><span className="offer-name">{offer.name}{offer.note && <span className="offer-note">{offer.note}</span>}</span><span className="offer-price">{formatPrice(offer)}<span className="offer-note">Supplier quote · recheck before booking</span></span></div>}
    </li>)}</ul>}
  </section>;
}
