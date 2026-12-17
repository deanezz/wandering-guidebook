import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { readPremiumGuide } from '@/lib/membership.functions';
import { SOURCE_LABEL } from '@/lib/guide-sections';

// All published guide sections are free. The server reader checks publication status before returning text.
export function PremiumGuide({ slug, sections, sample = false }: { slug: string; sections: readonly string[]; sample?: boolean }) {
  const read = useServerFn(readPremiumGuide);
  const query = useQuery({ queryKey: ['premium-guide', slug], queryFn: () => read({ data: { slug } }), enabled: !sample, staleTime: 60000 });
  if (sample) return <aside className="premium-guide" aria-label="Guide section note">
    <div className="eyebrow">Free guide</div><h2>More practical detail</h2>
    <p>This is an editorial starter guide. Check current entry rules, transport timetables, opening hours and local advice before travelling.</p>
  </aside>;
  if (query.isPending) return <aside className="premium-guide"><p role="status">Loading the full guide…</p></aside>;
  if (query.isError) return <aside className="premium-guide"><p role="alert">The guide details could not be loaded. Please try again.</p></aside>;
  const content = query.data?.sections ?? [];
  if (!content.length) return null;
  return <aside className="premium-guide" aria-label="Complete free guide">
    <div className="eyebrow">Complete guide · Free</div><h2>The practical guide</h2>
    <div className="premium-sections">{content.map((s) => <section key={s.key}><h3>{s.title}</h3><span className={`source-tag ${s.source}`}>{SOURCE_LABEL[s.source]}</span><p className="preserve-lines">{s.text}</p></section>)}</div>
  </aside>;
}
