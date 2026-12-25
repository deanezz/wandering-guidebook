import type { FlightSearch, FlightSource, FlightOffer } from './flights';

type DuffelSegment = {
  departing_at?: string;
  arriving_at?: string;
  origin?: { iata_code?: string };
  destination?: { iata_code?: string };
  operating_carrier?: { name?: string; iata_code?: string };
  marketing_carrier?: { name?: string; iata_code?: string };
  marketing_carrier_flight_number?: string;
  duration?: string;
};
type DuffelOffer = {
  id?: string;
  total_amount?: string;
  total_currency?: string;
  expires_at?: string;
  owner?: { name?: string };
  slices?: Array<{ segments?: DuffelSegment[] }>;
  passengers?: Array<{ 
    cabin?: { name?: string };
    baggages?: Array<{ type?: string; quantity?: number }>;
  }>;
};
type DuffelResponse = { data?: { offers?: DuffelOffer[] } };

const DUFFEL_URL = 'https://api.duffel.com/air/offer_requests?return_offers=true&supplier_timeout=20000';

function clock(value?: string): string {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC';
}
function durationLabel(value?: string): string {
  if (!value) return '';
  const match = value.match(/^PT(?:(\d+)H)?(?:(\d+)M)?$/);
  return match ? [match[1] ? `${match[1]}h` : '', match[2] ? `${match[2]}m` : ''].filter(Boolean).join(' ') : value;
}
function offerToFlight(offer: DuffelOffer): FlightOffer | null {
  const slices = offer.slices ?? [];
  const outbound = slices[0]?.segments ?? [];
  const inbound = slices[1]?.segments ?? [];
  const first = outbound[0];
  const last = outbound[outbound.length - 1];
  const amount = Number(offer.total_amount);
  if (!offer.id || !Number.isFinite(amount) || amount <= 0 || !first || !last) return null;
  const carriers = [...new Set(outbound.map((s) => s.operating_carrier?.name || s.marketing_carrier?.name).filter((v): v is string => !!v))];
  const baggageItems = offer.passengers?.[0]?.baggages ?? [];
  const baggage = baggageItems.map((b) => {
    const type = b.type === 'checked' ? 'checked bag' : b.type === 'carry_on' ? 'cabin bag' : b.type ?? 'bag';
    return b.quantity ? `${b.quantity} ${type}${b.quantity > 1 ? 's' : ''}` : type;
  }).join(', ');
  const stops = Math.max(0, outbound.length - 1);
  const stopover = stops ? outbound.slice(0, -1).map((s) => s.destination?.iata_code).filter(Boolean).join(', ') : '';
  const returnFirst = inbound[0], returnLast = inbound[inbound.length - 1];
  const totalMinutes = (() => {
    const start = Date.parse(first.departing_at ?? '');
    const end = Date.parse(last.arriving_at ?? '');
    return Number.isFinite(start) && Number.isFinite(end) && end > start ? Math.round((end - start) / 60000) : 0;
  })();
  const duration = totalMinutes ? `${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m` : durationLabel(first.duration);
  return {
    id: offer.id,
    airline: carriers.join(' + ') || offer.owner?.name || 'Airline',
    price: amount,
    currency: offer.total_currency ?? '',
    note: 'Total price for all selected passengers',
    outbound: [clock(first.departing_at), clock(last.arriving_at)].filter(Boolean).join(' – '),
    inbound: returnFirst && returnLast ? [clock(returnFirst.departing_at), clock(returnLast.arriving_at)].filter(Boolean).join(' – ') : '',
    duration,
    stops,
    stopover,
    baggage,
    ...(offer.expires_at ? { expiresAt: offer.expires_at } : {}),
  };
}

export async function searchFlights(input: FlightSearch): Promise<{ sources: FlightSource[]; estimates: null }> {
  const token = process.env['DUFFEL_ACCESS_TOKEN'];
  if (!token) throw new Error('Duffel is not configured. Add DUFFEL_ACCESS_TOKEN in Lovable Secrets.');
  const slices = [{ origin: input.from, destination: input.to, departure_date: input.depart },
    ...(input.ret ? [{ origin: input.to, destination: input.from, departure_date: input.ret }] : [])];
  const response = await fetch(DUFFEL_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Duffel-Version': 'v2',
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      data: {
        slices,
        passengers: Array.from({ length: input.passengers }, () => ({ type: 'adult' })),
        cabin_class: 'economy',
        ...(input.direct ? { max_connections: 0 } : {}),
      },
    }),
    signal: AbortSignal.timeout(65000),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    console.error('Duffel flight search failed', response.status, detail.slice(0, 1000));
    throw new Error(response.status === 401 || response.status === 403
      ? 'Duffel authentication failed. Check the server-side API token.'
      : 'Duffel could not return flights for this search. Please try again.');
  }
  const payload = await response.json() as DuffelResponse;
  const offers = (payload.data?.offers ?? [])
    .map(offerToFlight)
    .filter((offer): offer is FlightOffer => !!offer)
    .sort((a, b) => a.price - b.price)
    .slice(0, 30);
  const source: FlightSource = {
    id: 'duffel',
    site: 'Duffel',
    link: '',
    offers,
    failed: false,
    readAt: new Date().toISOString(),
    bagsFiltered: false,
    environment: token.startsWith('duffel_test_') ? 'test' : 'live',
  };
  return { sources: [source], estimates: null };
}
