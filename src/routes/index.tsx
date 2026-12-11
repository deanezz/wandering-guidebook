import { createFileRoute, Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { ArrowRight, ArrowUpRight, MapPin, Compass, BookOpen, Footprints, Globe2 } from 'lucide-react';
import { stories } from '@/lib/travel';
import { travelImage } from '@/lib/travel-images';
import { StoryCard } from '@/components/story-card';
import { publishedOptions } from '@/lib/post-queries';
import { pageMeta } from '@/lib/page-meta';
import { LoadError, MissingStory } from '@/components/route-feedback';
export const Route = createFileRoute('/')({loader:({context})=>context.queryClient.ensureQueryData(publishedOptions()),head:()=>pageMeta('For the endlessly curious','Personal travel stories, thoughtful guides, and places worth getting lost in.'),component:Index,errorComponent:LoadError,notFoundComponent:MissingStory});
function Index() {
  const {data:published}=useSuspenseQuery(publishedOptions());
  const visible=published.length ? published : stories;
  const featured=visible[0]!;
  return <main className="page-container"><section className="intro"><div className="eyebrow"><span className="tiny-line"/> A journal for the curious <span className="tiny-line"/></div><h1>There’s a whole world<br/> <em>waiting for you.</em></h1><p>Personal stories, thoughtful guides, and places worth getting lost in.<br/>For those who travel to feel, not just to see.</p></section>
  <section className="hero" aria-label="Featured travel story"><img src={travelImage(featured.image || 'amalfi')} alt={published.length ? featured.title : 'Pastel hillside houses overlooking the Amalfi Coast and Mediterranean Sea'} width={1792} height={1008} fetchPriority="high"/><div className="hero-content"><div className="eyebrow"><span className="tiny-line"/>{published.length ? 'From the journal' : 'Featured story · sample journal'}</div><h2>{featured.title}</h2><p>{featured.excerpt}</p><Link to="/journal/$slug" params={{slug:featured.slug}} className="light-button">Read the story <ArrowUpRight size={16}/></Link></div><span className="hero-location"><MapPin size={13}/>{published.length ? featured.destination : 'Amalfi Coast, Italy'}</span></section>
  <div className="manifesto-strip"><p>Less itinerary. More possibility.</p><span><Compass size={15} strokeWidth={1.4}/> Real experiences</span><span><BookOpen size={15} strokeWidth={1.4}/> Thoughtful guides</span><span><Footprints size={15} strokeWidth={1.4}/> A slower kind of travel</span></div>
  <section className="section"><div className="section-heading"><div><div className="eyebrow">Notes from the road</div><h2>The latest from elsewhere</h2></div><Link to="/stories" className="text-link">View all stories <ArrowRight size={15}/></Link></div><div className="story-grid">{(published.length ? visible.slice(0,3) : stories.slice(1,4)).map(story=><StoryCard key={story.slug} story={story}/>)}</div></section>
  <section className="section"><div className="section-heading"><div><div className="eyebrow">Where will you go?</div><h2>Follow your curiosity</h2></div><Link to="/destinations" className="text-link">Explore destinations <ArrowRight size={15}/></Link></div><div className="destination-grid">{[{name:'Europe',image:'amalfi',caption:'Old-world charm, new discoveries'},{name:'Asia',image:'kyoto',caption:'A different perspective'},{name:'Africa',image:'marrakech',caption:'Color, culture, and connection'},{name:'The outdoors',image:'mountains',caption:'Take the path less travelled'}].map(d=><Link to="/destinations" search={{region:d.name === 'The outdoors' ? 'Europe' : d.name}} key={d.name} className="destination-card"><img src={travelImage(d.image)} alt={`${d.name} travel inspiration`} loading="lazy" width={500} height={500}/><div className="destination-label"><div><h3>{d.name}</h3><p>{d.caption}</p></div><ArrowUpRight size={19}/></div></Link>)}</div></section>
  <section className="journal-note"><Globe2 className="note-icon" size={49} strokeWidth={1}/><div><h2>Travel is more than a place. It’s a perspective.</h2><p>This is a space for the unexpected detours, the people along the way, and the stories that stay with us long after we come home.</p></div><Link to="/about" className="text-link">Meet the journal <ArrowUpRight size={15}/></Link></section>
  {!published.length && <p className="demo-disclaimer">A preview of what’s possible: these sample stories and generated images will give way to your own published adventures.</p>}
  </main>;
}
