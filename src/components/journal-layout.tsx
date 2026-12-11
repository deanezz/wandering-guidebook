import { Link } from '@tanstack/react-router';
import { ArrowUpRight, Menu, X, Search, Compass } from 'lucide-react';
import { useEffect, useState } from 'react';

export function JournalHeader() {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return <header className="site-header"><div className="header-inner">
    <Link to="/" className="wordmark" aria-label="Elsewhere home">elsewhere<span className="wordmark-dot">.</span></Link>
    <nav aria-label="Main navigation" className={open ? 'main-nav is-open' : 'main-nav'}>
      <Link to="/destinations" onClick={() => setOpen(false)}>Destinations</Link>
      <Link to="/stories" onClick={() => setOpen(false)}>Guides</Link>
      <Link to="/stays" onClick={() => setOpen(false)}>Stays</Link>
      <Link to="/activities" onClick={() => setOpen(false)}>Activities</Link>
      <Link to="/nightlife" onClick={() => setOpen(false)}>Nightlife</Link>
      <Link to="/hidden-gems" onClick={() => setOpen(false)}>Hidden gems</Link>
      <Link to="/tourist-traps" onClick={() => setOpen(false)}>Tourist traps</Link>
      <Link to="/flights" onClick={() => setOpen(false)}>Flights</Link>
      <Link to="/compare" onClick={() => setOpen(false)}>Prices</Link>
      <Link to="/membership" onClick={() => setOpen(false)}>Membership</Link>
    </nav>
    <div className="header-actions"><Link to="/stories" className="search-link" aria-label="Search travel stories"><Search size={19}/></Link><Link to="/membership" className="small-cta">Go Premium <ArrowUpRight size={16}/></Link>{ready && <button className="menu-toggle" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>}</div>
  </div></header>;
}
export function JournalFooter() {
  return <footer className="site-footer"><div className="footer-top"><div><Link to="/" className="wordmark">elsewhere<span className="wordmark-dot">.</span></Link><p>The travel club built on real trips.</p></div><div className="footer-links"><Link to="/destinations">Destinations</Link><Link to="/stories">Stories & guides</Link><Link to="/stays">Stays</Link><Link to="/activities">Activities</Link><Link to="/nightlife">Nightlife</Link><Link to="/hidden-gems">Hidden gems</Link><Link to="/tourist-traps">Tourist traps</Link><Link to="/flights">Flights</Link><Link to="/compare">Compare prices</Link><Link to="/membership">Membership</Link><Link to="/about">About the club</Link><Link to="/studio">Writing studio</Link></div><Compass size={34} strokeWidth={1}/></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Elsewhere. All rights reserved.</span><span>Personal experiences and researched recommendations are always labelled.</span></div></footer>;
}
