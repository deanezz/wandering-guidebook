import type { TicketSearch, PriceSource } from './price-search';

type ViatorProduct = { productCode?: string; title?: string; pricing?: { summary?: { fromPrice?: number }; currency?: string }; productUrl?: string };
type ViatorResponse = { products?: ViatorProduct[]; totalCount?: number };

export async function searchViatorActivities(input: TicketSearch): Promise<PriceSource[]> {
  const apiKey = process.env['VIATOR_API_KEY'];
  const baseUrl = (process.env['VIATOR_API_BASE_URL'] || 'https://api.viator.com/partner').replace(/\/$/, '');
  const base: PriceSource = { id: 'viator', site: 'Viator', link: 'https://www.viator.com/', exactDates: false, offers: [], failed: false, priceBasis: 'from_price' };
  if (!apiKey) return [{ ...base, failed: true, status: 'not_configured', readAt: new Date().toISOString() }];
  try {
    const response = await fetch(`${baseUrl}/search/freetext`, {
      method: 'POST',
      headers: { 'exp-api-key': apiKey, Accept: 'application/json;version=2.0', 'Accept-Language': 'en-US', 'Content-Type': 'application/json' },
      body: JSON.stringify({ searchTerm: `${input.what} ${input.place}`, searchTypes: [{ searchType: 'PRODUCTS', pagination: { start: 1, count: 20 } }], currency: 'EUR', productFiltering: input.date ? { dateRange: { from: input.date, to: input.date } } : undefined, productSorting: { sort: 'TRAVELER_RATING', order: 'DESCENDING' } }),
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) { const detail = await response.text().catch(() => ''); console.error('Viator Partner API search failed', response.status, detail.slice(0, 500)); return [{ ...base, failed: true, status: 'unavailable', readAt: new Date().toISOString() }]; }
    const payload = await response.json() as ViatorResponse;
    const offers = (payload.products ?? []).flatMap((product) => {
      const name = product.title?.trim(), price = product.pricing?.summary?.fromPrice, currency = product.pricing?.currency ?? 'EUR', url = product.productUrl;
      if (!name || typeof price !== 'number' || !Number.isFinite(price) || price <= 0 || !url || !url.startsWith('https://')) return [];
      return [{ name, price, currency, note: input.date ? `Viator from price · selected date: ${input.date} · confirm availability on Viator` : 'Viator from price · confirm date and availability on Viator', url }];
    });
    return [{ ...base, offers, status: 'available', readAt: new Date().toISOString() }];
  } catch (error) { console.error('Viator Partner API search failed', error); return [{ ...base, failed: true, status: 'unavailable', readAt: new Date().toISOString() }]; }
}