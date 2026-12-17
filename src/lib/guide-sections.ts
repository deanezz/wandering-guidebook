// The Premium sections of an insider guide, in reading order. `personal: true` sections are first-hand by nature.
export const GUIDE_SECTIONS = [
  { key: 'wish', title: 'What I Wish I Knew Before Visiting', teaser: 'The things worth knowing before you go.', personal: true },
  { key: 'stay', title: 'Where to stay', teaser: 'Handpicked places to stay with the best value for money.', personal: false },
  { key: 'neighbourhoods', title: 'Best neighbourhoods', teaser: 'Which areas to base yourself in, and which to skip.', personal: false },
  { key: 'things', title: 'Best things to do', teaser: 'What is genuinely worth your time.', personal: false },
  { key: 'tickets', title: 'Tickets, passes & activities', teaser: 'Attraction tickets, city passes and experiences worth the money.', personal: false },
  { key: 'food', title: 'Restaurants & food', teaser: 'Where to eat, from local favourites to special occasions.', personal: false },
  { key: 'nightlife', title: 'Nightlife & parties', teaser: 'Where to go out: clubs, beach clubs, bars and festivals.', personal: false },
  { key: 'gems', title: 'Hidden gems', teaser: 'Places most visitors miss.', personal: false },
  { key: 'traps', title: 'Tourist traps to avoid', teaser: 'What is not worth the money or the queue.', personal: false },
  { key: 'views', title: 'Best beaches & viewpoints', teaser: 'The beaches and views worth the detour.', personal: false },
  { key: 'transport', title: 'Transport & getting around', teaser: 'Best-value flights, connections and how to get around.', personal: false },
  { key: 'daytrips', title: 'Recommended day trips', teaser: 'Where to go for a day, and how.', personal: false },
  { key: 'days', title: 'How many days to spend', teaser: 'How long is enough, and a day-by-day plan.', personal: false },
  { key: 'budget', title: 'Estimated daily budget', teaser: 'What a day really costs, by travel style.', personal: false },
  { key: 'favourites', title: 'My personal favourite experiences', teaser: 'The moments that made the trip.', personal: true },
  { key: 'differently', title: 'Things I would do differently', teaser: 'What to change if visiting again.', personal: true },
  { key: 'booking', title: 'Where to book & verified deals', teaser: 'The booking platforms and deals used for this trip.', personal: false },
] as const;
export type GuideSectionKey = (typeof GUIDE_SECTIONS)[number]['key'];
export type SectionSource = 'personal' | 'researched';
export type PremiumSection = { text: string; source: SectionSource };
export type PremiumText = Record<GuideSectionKey, PremiumSection>;
export const GUIDE_SECTION_KEYS = GUIDE_SECTIONS.map((s) => s.key) as [GuideSectionKey, ...GuideSectionKey[]];
export const SOURCE_LABEL: Record<SectionSource, string> = { personal: 'First-hand experience', researched: 'General research' };

export function emptyPremium(): PremiumText {
  return Object.fromEntries(GUIDE_SECTIONS.map((s) => [s.key, { text: '', source: s.personal ? 'personal' : 'researched' }])) as PremiumText;
}
// Reads stored sections, ignoring anything unknown or malformed.
export function readPremium(stored: unknown): PremiumText {
  const premium = emptyPremium();
  if (!stored || typeof stored !== 'object') return premium;
  const record = stored as Record<string, unknown>;
  for (const section of GUIDE_SECTIONS) {
    const value = record[section.key];
    if (!value || typeof value !== 'object') continue;
    const v = value as Record<string, unknown>;
    if (typeof v['text'] === 'string') premium[section.key] = { text: v['text'], source: sectionSource(section.key, v['source']) };
  }
  return premium;
}
// "My favourite experiences" and similar sections are always first-hand; others carry the owner's label.
export function sectionSource(key: GuideSectionKey, chosen: unknown): SectionSource {
  const section = GUIDE_SECTIONS.find((s) => s.key === key);
  return section?.personal || chosen !== 'researched' ? 'personal' : 'researched';
}
// The sections the owner has actually written; blank ones are not offered to members.
export function filledSections(premium: PremiumText): GuideSectionKey[] {
  return GUIDE_SECTIONS.filter((s) => premium[s.key].text.trim().length > 0).map((s) => s.key);
}
// What members read: written sections in order, each with its first-hand or research label.
export function memberSections(premium: PremiumText) {
  return GUIDE_SECTIONS.filter((s) => premium[s.key].text.trim().length > 0).map((s) => ({ key: s.key, title: s.title, text: premium[s.key].text, source: sectionSource(s.key, premium[s.key].source) }));
}
// What non-members may see of a guide's Premium part: section titles and a generic line, never the owner's text.
export function premiumPreview(keys: readonly string[]) {
  return GUIDE_SECTIONS.filter((s) => keys.includes(s.key)).map((s) => ({ key: s.key, title: s.title, teaser: s.teaser }));
}
