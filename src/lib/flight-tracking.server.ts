type AeroFlight = {
  ident?: string;
  ident_iata?: string;
  operator?: string;
  operator_iata?: string;
  origin?: { code_iata?: string; name?: string };
  destination?: { code_iata?: string; name?: string };
  status?: string;
  progress_percent?: number;
  scheduled_out?: string;
  estimated_out?: string;
  actual_out?: string;
  scheduled_in?: string;
  estimated_in?: string;
  actual_in?: string;
  gate_origin?: string;
  gate_destination?: string;
  terminal_origin?: string;
  terminal_destination?: string;
  baggage_claim?: string;
  cancelled?: boolean;
  diverted?: boolean;
  cancelled_at?: string;
};
type AeroResponse = { flights?: AeroFlight[] };

export type TrackedFlight = {
  ident: string;
  airline: string;
  origin: string;
  destination: string;
  status: string;
  progress: number | null;
  scheduledDeparture: string;
  estimatedDeparture: string;
  actualDeparture: string;
  scheduledArrival: string;
  estimatedArrival: string;
  actualArrival: string;
  departureGate: string;
  arrivalGate: string;
  departureTerminal: string;
  arrivalTerminal: string;
  baggageClaim: string;
  cancelled: boolean;
  diverted: boolean;
};
export type FlightTrackingResult = {
  provider: 'FlightAware';
  checkedAt: string;
  flights: TrackedFlight[];
  error: string;
};

const isoDay = /^\d{4}-\d{2}-\d{2}$/;
const clean = (value: unknown) => typeof value === 'string' ? value.slice(0, 120) : '';
const time = (value?: string) => value && !Number.isNaN(Date.parse(value)) ? value : '';

export async function lookupFlight(ident: string, date: string): Promise<FlightTrackingResult> {
  const apiKey = process.env['FLIGHTAWARE_API_KEY'];
  if (!apiKey) return { provider: 'FlightAware', checkedAt: new Date().toISOString(), flights: [], error: 'Live flight tracking is not connected yet. Add FLIGHTAWARE_API_KEY in Lovable Secrets to enable FlightAware tracking.' };
  const parsedDay = new Date(date + 'T00:00:00.000Z');
  if (!isoDay.test(date) || Number.isNaN(parsedDay.getTime()) || parsedDay.toISOString().slice(0, 10) !== date) {
    return { provider: 'FlightAware', checkedAt: new Date().toISOString(), flights: [], error: 'Choose a valid flight date.' };
  }
  const start = new Date(date + 'T00:00:00Z').toISOString();
  const end = new Date(Date.parse(start) + 86400000).toISOString();
  const url = new URL('https://aeroapi.flightaware.com/aeroapi/flights/' + encodeURIComponent(ident));
  url.searchParams.set('start', start);
  url.searchParams.set('end', end);
  url.searchParams.set('max_pages', '1');
  const response = await fetch(url, {
    headers: { 'x-apikey': apiKey, Accept: 'application/json' },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    console.error('FlightAware lookup failed', response.status, detail.slice(0, 500));
    return { provider: 'FlightAware', checkedAt: new Date().toISOString(), flights: [], error: response.status === 401 || response.status === 403
      ? 'Flight tracking authentication failed. Check the server-side FlightAware API key.'
      : 'FlightAware could not verify this flight right now. Please try again.' };
  }
  const payload = await response.json() as AeroResponse;
  const flights = (payload.flights ?? []).slice(0, 10).map((flight): TrackedFlight => ({
    ident: clean(flight.ident_iata || flight.ident),
    airline: clean(flight.operator),
    origin: clean(flight.origin?.code_iata || flight.origin?.name),
    destination: clean(flight.destination?.code_iata || flight.destination?.name),
    status: clean(flight.status) || (flight.cancelled ? 'Cancelled' : flight.diverted ? 'Diverted' : 'Status unavailable'),
    progress: typeof flight.progress_percent === 'number' && Number.isFinite(flight.progress_percent) ? Math.max(0, Math.min(100, flight.progress_percent)) : null,
    scheduledDeparture: time(flight.scheduled_out),
    estimatedDeparture: time(flight.estimated_out),
    actualDeparture: time(flight.actual_out),
    scheduledArrival: time(flight.scheduled_in),
    estimatedArrival: time(flight.estimated_in),
    actualArrival: time(flight.actual_in),
    departureGate: clean(flight.gate_origin),
    arrivalGate: clean(flight.gate_destination),
    departureTerminal: clean(flight.terminal_origin),
    arrivalTerminal: clean(flight.terminal_destination),
    baggageClaim: clean(flight.baggage_claim),
    cancelled: flight.cancelled === true,
    diverted: flight.diverted === true,
  }));
  return { provider: 'FlightAware', checkedAt: new Date().toISOString(), flights, error: '' };
}
