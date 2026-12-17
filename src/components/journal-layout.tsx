import { Link } from '@tanstack/react-router';
import { ArrowUpRight, Menu, X, Search, UserRound, Compass, Heart } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSession } from '@/hooks/use-session';

// Social profiles shown in the footer; the row stays hidden until real links are added.
const SOCIAL_LINKS: { label: string; href: string }[] = [];

export function JournalHeader() {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const { user } = useSession();
  const close = () => setOpen(false);
  return <header className="site-header"><div className="header-inner">
    <Link to="/" className="wordmark" aria-label="Elsewhere home">elsewhere<span className="wordmark-dot">.</span></Link>
    <nav aria-label="Main navigation" className={open ? 'main-nav is-open' : 'main-nav'}>
      <Link to="/travel" onClick={close}>Travel marketplace</Link>
      <Link to="/destinations" onClick={close}>Destinations</Link>
      <Link to="/stories" onClick={close}>Guides</Link>
      <Link to="/creators" onClick={close}>Creators & reviews</Link>
      <Link to="/stays" onClick={close}>Stays</Link>
      <Link to="/restaurants" onClick={close}>Eat & drink</Link>
      <Link to="/activities" onClick={close}>Things to do</Link>
      <Link to="/plan" onClick={close}>Plan a trip</Link>
      <Link to="/membership" onClick={close}>Membership</Link>
    </nav>
    <div className="header-actions"><Link to="/destinations" className="search-link" aria-label="All destinations"><Search size={19}/></Link>{user ? <Link to="/account" className="search-link" aria-label="My account"><UserRound size={19}/></Link> : <Link to="/auth" search={{ next: 'account' }} className="search-link" aria-label="Sign in"><UserRound size={19}/></Link>}<Link to="/destinations" className="small-cta">Explore free <ArrowUpRight size={16}/></Link>{ready && <button className="menu-toggle" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>}</div>
  </div></header>;
}
export function JournalFooter() {
  return <footer className="site-footer"><div className="footer-inner">
    <div className="footer-top">
      <div><Link to="/" className="wordmark">elsewhere<span className="wordmark-dot">.</span></Link><p>Travel more. Experience more. Spend smarter. The travel club built on real trips.</p>
        {SOCIAL_LINKS.length > 0 && <div className="footer-social">{SOCIAL_LINKS.map((s) => <a key={s.href} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}>{s.label.slice(0, 2)}</a>)}</div>}
      </div>
      <nav className="footer-cols" aria-label="Footer navigation">
        <div><h2>Explore</h2><ul><li><Link to="/destinations">Destinations</Link></li><li><Link to="/stories">Stories & guides</Link></li><li><Link to="/creators">Creators & reviews</Link></li><li><Link to="/hidden-gems">Hidden gems</Link></li><li><Link to="/tourist-traps">Tourist traps</Link></li></ul></div>
        <div><h2>Plan</h2><ul><li><Link to="/travel">Travel marketplace</Link></li><li><Link to="/stays">Stays</Link></li><li><Link to="/restaurants">Eat & drink</Link></li><li><Link to="/activities">Things to do</Link></li><li><Link to="/nightlife">Nightlife</Link></li><li><Link to="/transport">Getting around</Link></li><li><Link to="/flights">Flights</Link></li><li><Link to="/compare">Compare prices</Link></li></ul></div>
        <div><h2>The club</h2><ul><li><Link to="/membership">Billing & access</Link></li><li><Link to="/account">My account</Link></li><li><Link to="/saved">Saved</Link></li><li><Link to="/about">About the club</Link></li><li><Link to="/studio">Writing studio</Link></li></ul></div>
      </nav>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} Elsewhere. All rights reserved.</span><span>Personal experiences and researched recommendations are always labelled.</span></div>
  </div></footer>;
}

export function PhoneNavigation() {
  return <nav className="phone-navigation" aria-label="Phone navigation">
    <Link to="/destinations"><Compass size={21} aria-hidden="true"/><span>Explore</span></Link>
    <Link to="/saved"><Heart size={21} aria-hidden="true"/><span>Saved</span></Link>
    <Link to="/account"><UserRound size={21} aria-hidden="true"/><span>Account</span></Link>
  </nav>;
}
