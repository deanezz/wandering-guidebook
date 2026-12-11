import amalfi from '@/assets/amalfi.asset.json';
import kyoto from '@/assets/kyoto.asset.json';
import lisbon from '@/assets/lisbon.asset.json';
import mountains from '@/assets/mountains.asset.json';
import marrakech from '@/assets/marrakech.asset.json';
const images: Record<string, string> = { amalfi: amalfi.url, kyoto: kyoto.url, lisbon: lisbon.url, mountains: mountains.url, marrakech: marrakech.url };
export function travelImage(key: string) { return images[key] ?? key; }
