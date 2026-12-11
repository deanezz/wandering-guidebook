import { Link } from '@tanstack/react-router';
import { ArrowUpRight, Check, Crown } from 'lucide-react';

export const FREE_BENEFITS = ['Browse personal travel stories', 'Explore countries and destinations', 'View selected recommendations', 'Access limited travel tips', 'Preview Premium guides and deals'];
export const PREMIUM_BENEFITS = ['The complete destination guides', 'Handpicked accommodation with the best value for money', 'Recommended booking platforms and verified deals', 'Attraction tickets, city passes and experiences', 'Nightlife, parties and exclusive experiences', 'Detailed itineraries and travel budgets', 'Insider tips, hidden gems and money-saving strategies', 'Regularly updated recommendations', 'Price comparison for stays and tickets', 'Live flight prices and cheapest days to fly'];

export function AccessLevels() {
  return <div className="levels">
    <article className="level-card"><div className="eyebrow">Free</div><h3>Explore the club</h3><p className="level-price">€0 <span>no account needed</span></p><ul>{FREE_BENEFITS.map((b) => <li key={b}><Check size={16}/>{b}</li>)}</ul><Link to="/destinations" className="ghost-button">Start exploring <ArrowUpRight size={16}/></Link></article>
    <article className="level-card premium"><div className="premium-badge"><Crown size={14}/>Premium</div><h3>The full insider access</h3><p className="level-price">€9.99 <span>a month · or €49.99 once, for life</span></p><ul>{PREMIUM_BENEFITS.map((b) => <li key={b}><Check size={16}/>{b}</li>)}</ul><Link to="/membership" className="cta-button">Go Premium <ArrowUpRight size={16}/></Link></article>
  </div>;
}
