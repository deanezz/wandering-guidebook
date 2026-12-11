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
      <Link to="/" activeOptions={{ exact: true }} onClick={() => setOpen(false)}>Home</Link>
      <Link to="/destinations" onClick={() => setOpen(false)}>Destinations</Link>
      <Link to="/stories" onClick={() => setOpen(false)}>Stories & guides</Link>
      <Link to="/compare" onClick={() => setOpen(false)}>Compare prices</Link>
      <Link to="/membership" onClick={() => setOpen(false)}>Membership</Link>
      <Link to="/about" onClick={() => setOpen(false)}>About</Link>
    </nav>
    <div className="header-actions"><Link to="/stories" className="search-link" aria-label="Search travel stories"><Search size={19}/></Link><Link to="/destinations" className="small-cta">Find your next adventure <ArrowUpRight size={16}/></Link>{ready && <button className="menu-toggle" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>}</div>
  </div></header>;
}
export function JournalFooter() {
  return <footer className="site-footer"><div className="footer-top"><div><Link to="/" className="wordmark">elsewhere<span className="wordmark-dot">.</span></Link><p>A little curiosity. A world of possibility.</p></div><div className="footer-links"><Link to="/destinations">Destinations</Link><Link to="/stories">Stories & guides</Link><Link to="/compare">Compare prices</Link><Link to="/membership">Membership</Link><Link to="/about">About the journal</Link><Link to="/studio">Writing studio</Link></div><Compass size={34} strokeWidth={1}/></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Elsewhere. Made for the curious.</span><span>Go a little further. Stay a little longer.</span></div></footer>;
}
