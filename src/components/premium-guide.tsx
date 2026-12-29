import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Crown, Lock } from 'lucide-react';
import { useSession } from '@/hooks/use-session';
import { readPremiumGuide } from '@/lib/membership.functions';
import { premiumPreview, SOURCE_LABEL } from '@/lib/guide-sections';

// Members and the owner read the full Premium sections; everyone else sees their titles as a free preview.
// The text itself is only ever returned by the server after its membership check.
export function PremiumGuide({ slug, sections, sample = false }: { slug: string; sections: readonly string[]; sample?: boolean }) {
  const read = useServerFn(readPremiumGuide);
  const { user, ready } = useSession();
  const query = useQuery({ queryKey: ['premium-guide', slug, user?.id ?? ''], queryFn: () => read({ data: { slug } }), enabled: !sample && ready && !!user, staleTime: 60000 });
  if (sample) return <aside className="premium-guide" aria-label="Guide section note">
    <div className="eyebrow">Free guide</div><h2>More practical detail</h2>
    <p>This is an editorial starter guide. Check current entry rules, transport timetables, opening hours and local advice before travelling.</p>
  </aside>;
  if (!ready || (!!user && query.isPending)) return <aside className="premium-guide"><p role="status">Checking your access…</p></aside>;
  if (query.isError) return <aside className="premium-guide"><p role="alert">The guide details could not be loaded. Please try again.</p></aside>;
  if (query.data?.access) {
    const content = query.data.sections;
    if (!content.length) return null;
    return <aside className="premium-guide" aria-label="Premium guide">
      <div className="premium-badge"><Crown size={14}/>Premium guide</div><h2>The practical guide</h2>
      <div className="premium-sections">{content.map((s) => <section key={s.key}><h3>{s.title}</h3><span className={`source-tag ${s.source}`}>{SOURCE_LABEL[s.source]}</span><p className="preserve-lines">{s.text}</p></section>)}</div>
    </aside>;
  }
  const preview = premiumPreview(sections);
  if (!preview.length) return null;
  return <aside className="premium-guide locked" aria-label="Premium guide preview">
    <div className="premium-badge"><Crown size={14}/>Premium guide</div><h2>What the full guide covers</h2>
    <p>{user ? 'These sections are for Premium members. Premium is not on sale during the free beta; the guide above stays free to read.' : 'These sections are for Premium members. The guide above stays free to read.'}</p>
    <ul className="premium-preview">{preview.map((s) => <li key={s.key}><Lock size={15} aria-hidden="true"/><div><strong>{s.title}</strong><span>{s.teaser}</span></div></li>)}</ul>
    {!user && <Link to="/auth" search={{ next: 'account' }} className="cta-button">Member sign-in</Link>}
  </aside>;
}
