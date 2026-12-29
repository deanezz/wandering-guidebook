import { Link } from '@tanstack/react-router';
import { ArrowUpRight, Menu, X, Search, UserRound, Compass, Heart, Plane, BedDouble, Ticket, Utensils, Music2, Car, TrainFront, Bus, Luggage, ShieldCheck, Wifi, MapPinned, ChevronDown, CalendarDays, Bell } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSession } from '@/hooks/use-session';

// Social profiles shown in the footer; the row stays hidden until real links are added.
const SOCIAL_LINKS: { label: string; href: string }[] = [];
const megaItems = [{label:'Destinations',to:'/destinations',Icon:MapPinned},{label:'Flights',to:'/flights',Icon:Plane},{label:'Stays',to:'/stays',Icon:BedDouble},{label:'Things to do',to:'/activities',Icon:Ticket},{label:'Restaurants',to:'/restaurants',Icon:Utensils},{label:'Nightlife & events',to:'/nightlife',Icon:Music2}] as const;
const extras = [{label:'Car rental',to:'/transport',Icon:Car},{label:'Trains & rail passes',to:'/transport',Icon:TrainFront},{label:'Bus & coach',to:'/transport',Icon:Bus},{label:'Airport transfers',to:'/transport',Icon:Luggage},{label:'Travel insurance',to:'/plan',Icon:ShieldCheck},{label:'eSIM & connectivity',to:'/plan',Icon:Wifi}] as const;

export function JournalHeader() {
  const [open, setOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const { user } = useSession();
  useEffect(() => {
    if (!megaOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMegaOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [megaOpen]);
  const close = () => {
    setOpen(false);
    setMegaOpen(false);
  };
  return <header className="site-header"><div className="header-inner">
    <Link to="/" className="wordmark" aria-label="Elsewhere home"><span className="wordmark-symbol"><Compass size={19}/></span><span>elsewhere<span className="wordmark-dot">.</span><small>THE WORLD, WELL TRAVELLED</small></span></Link>
    <nav id="main-navigation" aria-label="Main navigation" className={open ? 'main-nav is-open' : 'main-nav'}>
      <button type="button" className="nav-menu-trigger" aria-expanded={megaOpen} aria-controls="explore-mega-menu" onClick={() => setMegaOpen(!megaOpen)}>Explore <ChevronDown size={15}/></button>
      <Link to="/travel" onClick={close}>Marketplace</Link>
      
      <Link to="/stories" onClick={close}>Guides</Link>
      <Link to="/creators" onClick={close}>Creators & reviews</Link>
      
      
      
      <Link to="/plan" onClick={close}>Plan a trip</Link>
      {user && <Link to="/notifications" onClick={close}>Notifications</Link>}
      <Link to="/membership" onClick={close}>Membership</Link>
      {megaOpen && <div id="explore-mega-menu" className="mega-menu"><div className="mega-menu-heading"><span className="eyebrow">Explore the world</span><Link to="/travel" onClick={close}>Open marketplace <ArrowUpRight size={14}/></Link></div><div className="mega-menu-grid">{megaItems.map(({label,to,Icon}) => <Link key={label} to={to} onClick={close}><Icon size={20}/><strong>{label}</strong><ArrowUpRight size={14}/></Link>)}</div><div className="mega-menu-extras"><span className="eyebrow">Travel essentials</span><div>{extras.map(({label,to,Icon}) => <Link key={label} to={to} onClick={close}><Icon size={15}/>{label}</Link>)}</div></div></div>}
    </nav>
    <div className="header-actions"><Link to="/travel" className="search-link" aria-label="Search all travel"><Search size={19}/></Link>{user ? <><Link to="/notifications" className="search-link" aria-label="Notifications"><Bell size={19}/></Link><Link to="/account" className="search-link" aria-label="My account"><UserRound size={19}/></Link></> : <Link to="/auth" search={{ next: 'account' }} className="search-link" aria-label="Sign in"><UserRound size={19}/></Link>}<Link to="/destinations" className="small-cta">Explore free <ArrowUpRight size={16}/></Link>{ready && <button type="button" className="menu-toggle" aria-controls="main-navigation" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>}</div>
  </div></header>;
}
export function JournalFooter() {
  return <footer className="site-footer"><div className="footer-inner">
    <div className="footer-top">
      <div><Link to="/" className="wordmark"><span className="wordmark-symbol"><Compass size={19}/></span><span>elsewhere<span className="wordmark-dot">.</span><small>THE WORLD, WELL TRAVELLED</small></span></Link><p>Thoughtful discovery, smarter planning and more meaningful journeys.</p>
        {SOCIAL_LINKS.length > 0 && <div className="footer-social">{SOCIAL_LINKS.map((s) => <a key={s.href} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}>{s.label.slice(0, 2)}</a>)}</div>}
      </div>
      <nav className="footer-cols" aria-label="Footer navigation">
        <div><h2>Explore</h2><ul><li><Link to="/destinations">Destinations</Link></li><li><Link to="/stories">Stories & guides</Link></li><li><Link to="/creators">Creators & reviews</Link></li><li><Link to="/hidden-gems">Hidden gems</Link></li><li><Link to="/tourist-traps">Tourist traps</Link></li></ul></div>
        <div><h2>Plan</h2><ul><li><Link to="/travel">Travel marketplace</Link></li><li><Link to="/stays">Stays</Link></li><li><Link to="/restaurants">Eat & drink</Link></li><li><Link to="/activities">Things to do</Link></li><li><Link to="/nightlife">Nightlife</Link></li><li><Link to="/transport">Getting around</Link></li><li><Link to="/flights">Flights</Link></li><li><Link to="/compare">Compare prices</Link></li></ul></div>
        <div><h2>The club</h2><ul><li><Link to="/membership">Billing & access</Link></li><li><Link to="/account">My account</Link></li><li><Link to="/saved">Saved</Link></li><li><Link to="/about">About the club</Link></li><li><Link to="/studio">Writing studio</Link></li></ul></div>
      </nav>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} Elsewhere. Travel well, go further.</span><span>Personal experiences and researched recommendations are always labelled.</span><nav aria-label="Legal"><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/contact">Contact</Link></nav></div>
  </div></footer>;
}

export function PhoneNavigation() {
  return <nav className="phone-navigation" aria-label="Phone navigation">
    <Link to="/destinations"><Compass size={21} aria-hidden="true"/><span>Explore</span></Link>
    <Link to="/plan"><CalendarDays size={21} aria-hidden="true"/><span>My trip</span></Link>
    <Link to="/saved"><Heart size={21} aria-hidden="true"/><span>Saved</span></Link>
    <Link to="/account"><UserRound size={21} aria-hidden="true"/><span>Account</span></Link>
  </nav>;
}
