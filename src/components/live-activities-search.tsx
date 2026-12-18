import { useMutation, useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useMemo, useState, type FormEvent } from 'react';
import { ArrowUpRight, CalendarDays, Compass, Lock, Search } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { comparePrices, getPriceAccess } from '@/lib/price-search.functions';
import { formatPrice, priceSearchSchema, type PriceSource } from '@/lib/price-search';
import './live-activities-search.css';

export function LiveActivitiesSearch() {
  const loadAccess = useServerFn(getPriceAccess);
  const access = useQuery({ queryKey: ['price-access'], queryFn: () => loadAccess(), staleTime: 60000 });
  return <section className="live-activities page-container" aria-labelledby="live-activities-title">
    <div className="live-activities-heading"><span className="eyebrow"><Compass size={14}/> LIVE DISCOVERY</span><h2 id="live-activities-title">Find experiences for your dates.</h2><p>Search ticket sellers for activities, tours, shows and events. Prices are shown only when a seller page displays them.</p></div>
    {access.data?.allowed ? <ActivityFinder/> : <aside className="live-activities-locked"><Lock size={17}/><div><strong>Sign in to search live offers</strong><p>Live seller searches are available to signed-in users.</p>{access.isError ? <p role="alert">Access could not be checked. Please reload.</p> : <Link to="/auth" search={{ next: "account" }}>Sign in <ArrowUpRight size={14}/></Link>}</div></aside>}
  </section>;
}

function ActivityFinder() {
  const search = useServerFn(comparePrices);
  const [place, setPlace] = useState('');
  const [what, setWhat] = useState('Tours and activities');
  const [date, setDate] = useState('');
  const [problem, setProblem] = useState('');
  const run = useMutation({ mutationFn: search });
  const sources = run.data?.sources ?? [];
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState<'recommended' | 'price'>('recommended');
  const found = sources.some((source) => source.offers.length > 0);
  const visibleSources = useMemo(() => sources.map((source) => ({ ...source, offers: [...source.offers].filter((offer) => !maxPrice || offer.price <= Number(maxPrice)).sort((a, b) => sort === 'price' ? a.price - b.price : 0) })), [sources, maxPrice, sort]);
  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = priceSearchSchema.safeParse({ kind: 'tickets', place, what, date });
    if (!parsed.success) { setProblem(parsed.error.issues[0]?.message ?? 'Check your search.'); return; }
    setProblem('');
    run.mutate({ data: parsed.data });
  }
  return <div className="live-activities-box">
    <form className="live-activities-form" onSubmit={submit}>
      <label>Destination<input value={place} onChange={(e) => setPlace(e.target.value)} placeholder="e.g. Lucerne, Switzerland" maxLength={80}/></label>
      <label>Experience type<input value={what} onChange={(e) => setWhat(e.target.value)} placeholder="Boat trip, museum, walking tour…" maxLength={80}/></label>
      <label>Date (optional)<span className="live-date-input"><CalendarDays size={15}/><input type="date" value={date} onChange={(e) => setDate(e.target.value)}/></span></label>
      <button className="editor-button" disabled={run.isPending}><Search size={15}/>{run.isPending ? 'Searching sellers…' : 'Find activities'}</button>
    </form>
    {problem && <p role="alert" className="editor-error">{problem}</p>}
    {run.isPending && <p role="status" className="live-activities-note">Checking current seller pages. This can take up to a minute.</p>}
    {run.isError && <p role="alert" className="editor-error">The search could not be completed. Please try again.</p>}
    {run.data?.error && <p role="alert" className="editor-error">{run.data.error}</p>}
    {run.data?.allowed && <><p className="live-activities-note">{found ? 'Prices were read from seller pages just now. They are not guaranteed inventory or confirmed availability. Confirm dates, availability and final terms with the seller.' : 'No priced offers were found this time. You can still open the seller pages below.'}</p><div className="live-activities-tools"><label>Maximum price<input type="number" min="0" step="1" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="Any price"/></label><label>Sort results<select value={sort} onChange={(e) => setSort(e.target.value as 'recommended' | 'price')}><option value="recommended">Seller order</option><option value="price">Lowest price first</option></select></label></div><div className="live-activities-results">{visibleSources.map((source) => <ActivitySource key={source.id} source={source} place={place} date={date}/>)}</div></>}
  </div>;
}

function ActivitySource({ source, place, date }: { source: PriceSource; place: string; date: string }) {
  return (
    <article className="live-activity-source">
      <header>
        <strong>{source.site}</strong>
        {source.link && <a href={source.link} target="_blank" rel="noopener noreferrer">Open seller <ArrowUpRight size={14}/></a>}
      </header>
      {source.failed ? <p>Could not read this seller just now.</p> : null}
      {!source.failed && source.offers.length === 0 ? <p>No priced offers found on this page.</p> : null}
      {!source.failed && source.offers.length > 0 ? (
        <ul>
          {source.offers.map((offer, index) => (
            <li key={offer.name + index}>
              <a href={offer.url} target="_blank" rel="noopener noreferrer">
                <span><strong>{offer.name}</strong>{offer.note && <small>{offer.note}</small>}</span>
                <b>{formatPrice(offer)} <ArrowUpRight size={14}/></b>
              </a>
              <button type="button" className="live-activity-save" onClick={() => saveActivityToTrip(offer.name, place, date, source.site, formatPrice(offer), offer.url)}>＋ Add to trip</button>
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}


function saveActivityToTrip(title: string, place: string, date: string, provider: string, price: string, url: string) {
  try {
    const key = 'elsewhere-trip-draft-v2';
    const raw = localStorage.getItem(key) ?? localStorage.getItem('elsewhere-trip-draft-v1');
    const trip = raw ? JSON.parse(raw) as { stops?: Array<Record<string, unknown>> } : { stops: [] };
    const stops = Array.isArray(trip.stops) ? trip.stops : [];
    stops.push({ id: crypto.randomUUID(), title, date, time: '', location: place, category: 'Activity', notes: [`Found via ${provider}`, `Seller price shown: ${price}`, url].filter(Boolean).join(' · '), duration: 'To confirm' });
    localStorage.setItem(key, JSON.stringify({ ...trip, stops }));
    window.dispatchEvent(new CustomEvent('trip-draft-updated'));
    window.alert('Added to your trip workspace on this device.');
  } catch { window.alert('Could not save this activity. Open your trip workspace and try again.'); }
}
