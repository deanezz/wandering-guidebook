import { createFileRoute } from '@tanstack/react-router';
import { useMutation } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState, type FormEvent } from 'react';
import { trackFlight } from '@/lib/flight-tracking.functions';
import type { TrackedFlight } from '@/lib/flight-tracking.server';
import { pageMeta } from '@/lib/page-meta';

export const Route = createFileRoute('/flight-tracker')({
  head: () => pageMeta('Flight tracker', 'Check live flight status, departure and arrival updates.'),
  component: FlightTracker,
});

function localDay() {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
}
function displayTime(value: string) {
  if (!value) return 'Not available';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Not available' : date.toLocaleString([], { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function FlightTracker() {
  const [ident, setIdent] = useState('');
  const [date, setDate] = useState(localDay());
  const search = useServerFn(trackFlight);
  const run = useMutation({ mutationFn: search });
  function submit(event: FormEvent) {
    event.preventDefault();
    run.mutate({ data: { ident, date } });
  }
  const result = run.data;
  return <main className="page-container compare flights">
    <div className="article-title">
      <div className="eyebrow">Flight status</div>
      <h1>Know before you go.</h1>
      <p>Check a specific flight against live operational data from FlightAware. Gate and timing information can change; always follow airport and airline instructions.</p>
    </div>
    <section className="compare-box">
      <form className="compare-form" onSubmit={submit}>
        <div className="editor-fields">
          <label className="editor-label">Flight number
            <input value={ident} onChange={(event) => setIdent(event.target.value.toUpperCase())} placeholder="e.g. LX123 or BA456" maxLength={8} autoComplete="off" required />
          </label>
          <label className="editor-label">Flight date
            <input type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
          </label>
        </div>
        <button className="editor-button" disabled={run.isPending}>{run.isPending ? 'Checking FlightAware…' : 'Track flight'}</button>
      </form>
      {run.isPending && <p role="status" className="compare-note">Checking the latest available flight status…</p>}
      {run.isError && <p role="alert" className="editor-error">The flight could not be checked. Please try again.</p>}
      {result?.error && <p role="alert" className="editor-error compare-note">{result.error}</p>}
      {result && !result.error && <section className="flight-results" aria-live="polite">
        <p className="compare-note">Source: {result.provider} · Checked {displayTime(result.checkedAt)}</p>
        {result.flights.length === 0 ? <p>No matching flight was returned for that number and date. Check the flight number and local travel date.</p> : result.flights.map((flight, index) => <FlightStatus key={flight.ident + index} flight={flight} />)}
      </section>}
      <p className="compare-note">Tracking is separate from flight booking. This page does not change a reservation or replace airline notifications.</p>
    </section>
  </main>;
}

function FlightStatus({ flight }: { flight: TrackedFlight }) {
  const departure = flight.actualDeparture || flight.estimatedDeparture || flight.scheduledDeparture;
  const arrival = flight.actualArrival || flight.estimatedArrival || flight.scheduledArrival;
  return <article className="flight-source">
    <div className="compare-source-head">
      <h2>{flight.ident || 'Flight'} {flight.airline && <span className="offer-note">· {flight.airline}</span>}</h2>
      <span className="tag vivid">{flight.status}</span>
    </div>
    <div className="editor-fields">
      <div><strong>{flight.origin || 'Origin'}</strong><p className="offer-note">Departure · {displayTime(departure)}</p>{flight.departureTerminal && <p className="offer-note">Terminal {flight.departureTerminal}</p>}{flight.departureGate && <p className="offer-note">Gate {flight.departureGate}</p>}</div>
      <div><strong>{flight.destination || 'Destination'}</strong><p className="offer-note">Arrival · {displayTime(arrival)}</p>{flight.arrivalTerminal && <p className="offer-note">Terminal {flight.arrivalTerminal}</p>}{flight.arrivalGate && <p className="offer-note">Gate {flight.arrivalGate}</p>}{flight.baggageClaim && <p className="offer-note">Baggage · {flight.baggageClaim}</p>}</div>
    </div>
    {flight.progress !== null && <p className="compare-note">Flight progress: {flight.progress}%</p>}
    {flight.cancelled && <p role="alert" className="editor-error">This flight is marked as cancelled by the data provider.</p>}
    {flight.diverted && <p role="alert" className="editor-error">This flight is marked as diverted by the data provider.</p>}
  </article>;
}
