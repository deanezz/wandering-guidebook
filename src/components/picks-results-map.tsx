import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, MapPin } from 'lucide-react';
import type { Pick } from '@/lib/picks';
import './picks-results-map.css';

type LatLng = [number, number];
type LeafletMarker = { bindPopup(node: HTMLElement): LeafletMarker; addTo(map: LeafletMap): LeafletMarker; openPopup(): void };
type LeafletMap = { setView(center: LatLng, zoom: number): LeafletMap; fitBounds(bounds: LatLng[], options?: { padding?: [number, number]; maxZoom?: number }): LeafletMap; remove(): void };
type LeafletApi = {
  map(element: HTMLElement, options?: Record<string, unknown>): LeafletMap;
  tileLayer(url: string, options?: Record<string, unknown>): { addTo(map: LeafletMap): void };
  marker(position: LatLng): LeafletMarker;
  latLngBounds(points: LatLng[]): LatLng[];
};
declare global { interface Window { L?: LeafletApi } }

let leafletLoader: Promise<LeafletApi> | null = null;
function loadLeaflet(): Promise<LeafletApi> {
  if (typeof window !== 'undefined' && window.L) return Promise.resolve(window.L);
  if (leafletLoader) return leafletLoader;
  const loader: Promise<LeafletApi> = new Promise<LeafletApi>((resolve, reject) => {
    const cssId = 'leaflet-map-css';
    if (!document.getElementById(cssId)) {
      const link = document.createElement('link');
      link.id = cssId; link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }
    const existing = document.querySelector<HTMLScriptElement>('script[data-leaflet-map]');
    if (existing) {
      existing.addEventListener('load', () => window.L ? resolve(window.L) : reject(new Error('Map library unavailable')), { once: true });
      existing.addEventListener('error', () => reject(new Error('Map library failed to load')), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.async = true; script.dataset['leafletMap'] = 'true';
    script.onload = () => window.L ? resolve(window.L) : reject(new Error('Map library unavailable'));
    script.onerror = () => reject(new Error('Map library failed to load'));
    document.head.appendChild(script);
  }).catch((error) => { leafletLoader = null; throw error; });
  leafletLoader = loader;
  return loader;
}

export function PicksResultsMap({ picks }: { picks: Pick[] }) {
  const host = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);
  const locations = picks.filter((p) => Number.isFinite(p.latitude) && Number.isFinite(p.longitude))
    .map((p) => ({ pick: p, point: [Number(p.latitude), Number(p.longitude)] as LatLng }));
  useEffect(() => {
    let map: LeafletMap | undefined;
    let cancelled = false;
    if (!host.current || !locations.length) return;
    loadLeaflet().then((L) => {
      if (cancelled || !host.current) return;
      map = L.map(host.current, { scrollWheelZoom: false });
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);
      const points: LatLng[] = [];
      locations.forEach(({ pick, point }) => {
        points.push(point);
        const popup = document.createElement('div');
        popup.className = 'picks-map-popup';
        const title = document.createElement('strong');
        title.textContent = pick.name;
        const place = document.createElement('span');
        place.textContent = [pick.area, pick.city, pick.country].filter(Boolean).join(' · ');
        popup.append(title, place);
        if (pick.booking_url) {
          const link = document.createElement('a');
          link.href = pick.booking_url; link.target = '_blank'; link.rel = 'noopener noreferrer';
          link.textContent = 'View details ↗';
          popup.append(link);
        }
        L.marker(point).bindPopup(popup).addTo(map!);
      });
      if (points.length === 1 && points[0]) map.setView(points[0], 14);
      else map.fitBounds(points, { padding: [32, 32], maxZoom: 14 });
    }).catch(() => { if (!cancelled) setError(true); });
    return () => { cancelled = true; map?.remove(); };
  }, [picks]);
  return <section className="picks-results-map" aria-label="Map of matching recommendations">
    <div className="picks-results-map-head">
      <div><div className="eyebrow">Explore the map</div><h2>{locations.length} mapped {locations.length === 1 ? 'place' : 'places'}</h2></div>
      <span>{picks.length - locations.length ? `${picks.length - locations.length} without coordinates` : 'All results mapped'}</span>
    </div>
    {locations.length ? <>
      <div className="picks-results-map-canvas" ref={host} role="application" aria-label="Interactive map with a marker for each recommendation"/>
      {error && <p className="picks-map-fallback">The interactive map could not load. You can still open each location using the links on its result card.</p>}
      <ul className="picks-map-location-list">{locations.map(({ pick }) => <li key={pick.id}><MapPin size={15}/><span><strong>{pick.name}</strong><small>{[pick.city, pick.country].filter(Boolean).join(', ')}</small></span>{pick.booking_url && <a href={pick.booking_url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${pick.name}`}><ArrowUpRight size={15}/></a>}</li>)}</ul>
      <p className="picks-map-attribution">Map data &copy; OpenStreetMap contributors. <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">About map data</a>.</p>
    </> : <p className="picks-map-fallback">No matching recommendations have coordinates yet. Add latitude and longitude to a recommendation to show it here.</p>}
  </section>;
}
