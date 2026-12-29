import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { BookOpen } from 'lucide-react';
import { readPremiumGuide } from '@/lib/membership.functions';
import { SOURCE_LABEL } from '@/lib/guide-sections';

export function PremiumGuide({ slug, sample = false }: { slug: string; sections: readonly string[]; sample?: boolean }) {
  const read = useServerFn(readPremiumGuide);
  const query = useQuery({
    queryKey: ['published-guide-details', slug],
    queryFn: () => read({ data: { slug } }),
    enabled: !sample,
    staleTime: 60000,
  });

  if (sample) return <aside className="premium-guide" aria-label="Guide section note">
    <div className="eyebrow">Free guide</div><h2>More practical detail</h2>
    <p>This is an editorial starter guide. Check current entry rules, transport timetables, opening hours and local advice before travelling.</p>
  </aside>;

  if (query.isPending) return <aside className="premium-guide"><p role="status">Loading guide details…</p></aside>;
  if (query.isError) return <aside className="premium-guide"><p role="alert">The guide details could not be loaded. Please try again.</p></aside>;

  const content = query.data?.sections ?? [];
  if (!content.length) return null;

  return <aside className="premium-guide" aria-label="Additional free guide details">
    <div className="premium-badge"><BookOpen size={14}/>Free guide</div>
    <h2>The practical guide</h2>
    <div className="premium-sections">{content.map((section) => <section key={section.key}>
      <h3>{section.title}</h3>
      <span className={`source-tag ${section.source}`}>{SOURCE_LABEL[section.source]}</span>
      <p className="preserve-lines">{section.text}</p>
    </section>)}</div>
  </aside>;
}
