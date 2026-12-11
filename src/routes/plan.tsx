import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowUpRight, Bus, Plane, Scale } from 'lucide-react';
import { pageMeta } from '@/lib/page-meta';

export const Route = createFileRoute('/plan')({ head: () => pageMeta('Plan a trip', 'Plan your trip with Elsewhere: find flights, compare prices for stays and tickets, and work out how to get around.'), component: Plan });

const TOOLS = [
  { to: '/flights', icon: Plane, title: 'Flights', text: 'Open your trip on the main booking sites in one tap. Premium members also read live prices and the cheapest days to fly.' },
  { to: '/compare', icon: Scale, title: 'Compare prices', text: 'Premium members check stays and tickets across booking sites side by side before they book.' },
  { to: '/transport', icon: Bus, title: 'Getting around', text: 'Airport transfers, public transport, taxis and the cheapest practical ways to move around each destination.' },
] as const;

function Plan() {
  return <main className="page-container">
    <section className="collection-intro"><div className="eyebrow">Plan a trip</div><h1>Everything you need before you book</h1><p>Start with the flight, check prices before you pay, and know how to get around when you land.</p></section>
    <div className="hub-tiles">{TOOLS.map((t) => <Link key={t.to} to={t.to} className="hub-tile"><t.icon size={26}/><h2>{t.title}</h2><p>{t.text}</p><span className="text-link">Open <ArrowUpRight size={14}/></span></Link>)}</div>
  </main>;
}
