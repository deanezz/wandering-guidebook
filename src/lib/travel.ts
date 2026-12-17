import { regionalGuides } from './regional-guides';

export type TravelStory = {
  slug: string;
  title: string;
  destination: string;
  region: string;
  category: string;
  excerpt: string;
  readTime: string;
  image: string;
  sections: { title: string; text: string }[];
};

// A small, fixed demo collection; a growing publication should store content outside code.
const baseStories: TravelStory[] = [
  { slug: 'a-slower-side-of-the-amalfi-coast', title: 'A slower side of the Amalfi Coast', destination: 'Italy', region: 'Europe', category: 'Personal stories', excerpt: 'Salt in the air, winding coastal paths, and the little moments that make you stay a little longer.', readTime: '8 min read', image: 'amalfi', sections: [
    { title: 'Take the long way', text: 'The coast is best approached without a checklist. Leave time between towns, wander away from the main square, and let a small café become the highlight of the afternoon. This sample travel journal is a starting point for your own story, not a record of a trip taken by the author.' },
    { title: 'A little planning goes a long way', text: 'Consider visiting in spring or early autumn, when the heat is gentler. Check seasonal ferry schedules before relying on a boat connection, and book accommodation early. Coastal roads can be busy, so allow more time than the distance suggests.' },
    { title: 'Make room for the unexpected', text: 'Choose one main experience each day and leave the rest open. A walk, a long lunch, and a swim can be enough. Respect local residents, keep noise down in villages, and carry a refillable water bottle.' },
  ] },
  { slug: 'kyoto-beyond-the-postcards', title: 'Kyoto, beyond the postcards', destination: 'Japan', region: 'Asia', category: 'Travel guides', excerpt: 'Quiet lanes, neighborhood cafés, and a more thoughtful way to explore Japan’s ancient capital.', readTime: '6 min read', image: 'kyoto', sections: [
    { title: 'Start with a neighborhood', text: 'Rather than crossing the city to collect sights, choose one neighborhood and explore on foot. Visit popular places early, take breaks in small cafés, and leave room for the less photographed streets.' },
    { title: 'Travel with care', text: 'Follow signs about photography and private lanes, especially around residential areas. Never block paths or photograph people without permission. Check each temple’s current opening times and entry requirements before visiting.' },
    { title: 'Keep your days simple', text: 'Plan a temple or garden in the morning, a relaxed lunch, and a neighborhood walk in the afternoon. Comfortable shoes and a public transport plan will make a bigger difference than a packed itinerary.' },
  ] },
  { slug: 'a-weekend-in-lisbon', title: 'A weekend in Lisbon, one hill at a time', destination: 'Portugal', region: 'Europe', category: 'Travel guides', excerpt: 'A city of sun-washed streets, tiled façades, and very good reasons to take the scenic route.', readTime: '5 min read', image: 'lisbon', sections: [
    { title: 'Day one: get your bearings', text: 'Spend your first morning walking through central Lisbon and finding a viewpoint. Allow time for the hills and wear shoes with good grip on the cobbled streets. Stop for coffee instead of rushing between attractions.' },
    { title: 'Day two: follow your curiosity', text: 'Choose between a museum, the waterfront, or another neighborhood. Check opening days before setting off. Public transport is useful, but popular trams can be crowded; avoid using them solely as a photo opportunity during busy commuting hours.' },
    { title: 'A few useful details', text: 'Reserve popular restaurants when possible, carry a light layer for breezy evenings, and keep valuables secure on crowded transport. This is a sample guide; verify current local advice before travelling.' },
  ] },
  { slug: 'finding-stillness-in-the-dolomites', title: 'Finding stillness in the Dolomites', destination: 'Italy', region: 'Europe', category: 'Personal stories', excerpt: 'Early starts, alpine air, and the joy of feeling very small in a very big landscape.', readTime: '7 min read', image: 'mountains', sections: [
    { title: 'Let the mountains set the pace', text: 'A mountain day need not be about reaching the highest point. A short walk, a lakeside stop, or a quiet view can be just as memorable. This illustrative journal leaves space for your own real experiences.' },
    { title: 'Be prepared', text: 'Choose a route that suits your fitness and experience. Check local weather, trail closures, and lift schedules, carry layers and water, and turn back if conditions change. Seek local guidance for exposed or technical routes.' },
  ] },
  { slug: 'marrakech-with-an-open-mind', title: 'Marrakech, with an open mind', destination: 'Morocco', region: 'Africa', category: 'Travel guides', excerpt: 'Beyond the busy souks: peaceful courtyards, warm hospitality, and a city full of texture.', readTime: '6 min read', image: 'marrakech', sections: [
    { title: 'Find a calm starting point', text: 'Choose accommodation that gives you a quiet place to return to. Explore the medina in small sections and use a reliable offline map. A licensed local guide can help provide context as well as directions.' },
    { title: 'Be a considerate guest', text: 'Dress with local customs in mind, ask before taking photographs, and agree prices before accepting services. Allow time to pause over tea and learn about the places you visit.' },
  ] },
  { slug: 'the-art-of-packing-less', title: 'The art of packing a little less', destination: 'Everywhere', region: 'Travel tips', category: 'Travel tips', excerpt: 'A lighter bag, a clearer mind, and more freedom to follow the road wherever it leads.', readTime: '4 min read', image: 'mountains', sections: [
    { title: 'Pack for the trip you are actually taking', text: 'Check the forecast and the activities you have planned. Choose layers that work together, comfortable shoes, and a small set of essentials. Leave “just in case” items behind when they are easy to find at your destination.' },
    { title: 'Keep the essentials close', text: 'Carry travel documents, necessary medication, and valuables in your hand luggage. Check airline restrictions and entry requirements before leaving. A lighter bag should never come at the expense of safety or health.' },
  ] },
];
export const stories: TravelStory[] = [...baseStories, ...regionalGuides];
export function filterStories(category = '', query = '') {
  const q = query.trim().toLowerCase();
  return stories.filter(story => (!category || story.category === category || story.region === category) && (!q || `${story.title} ${story.destination} ${story.excerpt}`.toLowerCase().includes(q)));
}
