import { Link } from '@tanstack/react-router';
import { ArrowRight, Crown } from 'lucide-react';
import { travelImage } from '@/lib/travel-images';
export type StoryCardData = { slug: string; title: string; destination: string; category: string; excerpt: string; image: string; readTime?: string; premium_sections?: string[] };
export function StoryCard({ story }: { story: StoryCardData }) {
  return <article className="story-card"><Link to="/journal/$slug" params={{ slug: story.slug }} aria-label={story.title}>
    <div className="card-image">{story.image && <img src={travelImage(story.image)} alt={story.destination === 'Everywhere' ? 'An open alpine landscape' : `A view of ${story.destination}`} width={700} height={470} loading="lazy"/>}<span className="category-tag">{story.category}</span>{!!story.premium_sections?.length && <span className="premium-tag"><Crown size={12}/>Premium guide</span>}</div>
    <div className="card-meta"><span className="destination">{story.destination}</span><span>·</span><span>{story.readTime ?? 'From the club'}</span></div><h3>{story.title}</h3><p>{story.excerpt}</p><span className="card-read">Read more <ArrowRight size={14}/></span>
  </Link></article>;
}
