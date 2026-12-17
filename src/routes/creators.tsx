import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowRight, BadgeCheck, Camera, CircleDollarSign, Handshake, MessageSquareText, ShieldCheck, Users } from 'lucide-react';
import { pageMeta } from '@/lib/page-meta';

export const Route = createFileRoute('/creators')({
  head: () => pageMeta('Travel creators & reviews', 'Discover the creator review programme planned for Elsewhere: first-hand travel experiences, transparent sponsorship labels and trusted recommendations.'),
  component: Creators,
});

const principles = [
  { icon: Camera, title: 'Real experiences', text: 'Reviews should be based on places and services a creator has personally experienced, with the date and context made clear.' },
  { icon: BadgeCheck, title: 'Clear verification', text: 'First-hand creator claims, verified bookings and community reviews are separate signals—not interchangeable badges.' },
  { icon: Handshake, title: 'Honest partnerships', text: 'Paid campaigns, complimentary stays and affiliate commissions must be disclosed. Payment never buys a positive rating.' },
  { icon: CircleDollarSign, title: 'Fair creator earnings', text: 'Eligible referral commissions and fixed campaign fees should be transparent, with no reward tied to a favourable review.' },
];

function Creators() {
  return <main className="page-container creator-page">
    <section className="creator-hero">
      <div className="eyebrow"><Users size={14}/> The people behind the recommendations</div>
      <h1>Travel advice from people who have actually been there.</h1>
      <p>Elsewhere is building a global network of travel creators whose honest reviews help people choose hotels, restaurants, transport, tours, events and experiences—from affordable finds to exceptional luxury.</p>
      <div className="creator-hero-actions">
        <Link to="/stories" className="cta-button">Explore travel stories <ArrowRight size={16}/></Link>
        <Link to="/travel" className="ghost-button">Explore the marketplace</Link>
      </div>
      <p className="creator-status">Creator profiles, review submissions and creator payouts are not live yet. This page previews the programme and standards; it does not accept applications or publish reviews.</p>
    </section>

    <section className="creator-community-next">
      <div><div className="eyebrow">Join the travel conversation</div><h2>Discover ideas from the Elsewhere community.</h2><p>Explore published travel stories and guides, save useful recommendations to your account, and build your own trip collection. Creator applications and public review submissions are not enabled yet.</p></div>
      <div className="creator-hero-actions"><Link to="/stories" className="cta-button">Explore stories <ArrowRight size={16}/></Link><Link to="/auth" search={{ next: 'account' }} className="ghost-button">Create an account <ArrowRight size={16}/></Link></div>
    </section>

    <section className="marketplace-section">
      <div className="section-heading"><div><div className="eyebrow">A review system built on trust</div><h2>Influence should earn trust, not buy it.</h2></div></div>
      <div className="creator-principles">
        {principles.map(({ icon: Icon, title, text }) => <article className="creator-principle" key={title}>
          <div className="marketplace-card-icon"><Icon size={22}/></div>
          <h3>{title}</h3><p>{text}</p>
        </article>)}
      </div>
    </section>

    <section className="creator-labels-section">
      <div><div className="eyebrow">Labels travellers can understand</div><h2>Know what each review actually means.</h2><p>A creator's opinion, a supplier's booking record and a paid campaign answer different questions. The platform will show them separately.</p></div>
      <div className="creator-label-list">
        <div><strong>Creator experienced</strong><span>The creator declares a first-hand visit or use, with date and context.</span></div>
        <div><strong>Booking verified</strong><span>A qualifying booking has been confirmed through an approved source.</span></div>
        <div><strong>Sponsored</strong><span>The creator or platform received payment or another material benefit.</span></div>
        <div><strong>Affiliate</strong><span>The creator may earn a commission if a traveller books through a link.</span></div>
        <div><strong>Community review</strong><span>A traveller contribution, with its verification status shown separately.</span></div>
      </div>
    </section>

    <section className="creator-bottom">
      <div className="creator-bottom-icon"><ShieldCheck size={25}/></div>
      <div><div className="eyebrow">Editorial independence</div><h2>Businesses can advertise. They cannot buy a good review.</h2><p>Sponsored placements will be clearly labelled and kept separate from organic ratings and review order. Honest negative feedback must remain possible, subject to fair moderation and a right of reply.</p></div>
      <Link to="/about" className="ghost-button">About Elsewhere <ArrowRight size={15}/></Link>
    </section>
  </main>;
}
