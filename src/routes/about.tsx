import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowUpRight } from 'lucide-react';
import { travelImage } from '@/lib/travel-images';
import { pageMeta } from '@/lib/page-meta';

export const Route = createFileRoute('/about')({
  head: () => pageMeta('About Elsewhere', 'Discover how Elsewhere brings destination inspiration, practical travel information and trip planning together.'),
  component: About,
});

function About() {
  return (
    <main className="page-container">
      <section className="about-layout">
        <div>
          <div className="eyebrow">About Elsewhere</div>
          <h1>Built on real trips, not press releases.</h1>
          <p>Elsewhere brings destination inspiration, practical travel information and trip-planning tools together in one place.</p>
          <p>All published guides and recommendations are free to explore during our beta. Personal experiences are marked as such, and researched recommendations are labelled separately.</p>
          <p>We are building towards a more connected way to plan a journey, from choosing where to go to keeping the details organised.</p>
          <Link to="/destinations" className="cta-button">Explore destinations <ArrowUpRight size={16} /></Link>
        </div>
        <img src={travelImage('mountains')} alt="An alpine trail winding beneath the Dolomites" fetchPriority="high" width={900} height={1200} />
      </section>
    </main>
  );
}
