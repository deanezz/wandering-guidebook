import { Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { ArrowUpRight, Crown, Lock } from 'lucide-react';
import { useSession } from '@/hooks/use-session';
import { readPremiumGuide } from '@/lib/membership.functions';
import { GUIDE_SECTION_KEYS, SOURCE_LABEL, premiumPreview } from '@/lib/guide-sections';

// The Premium part of a guide: full text for members and the owner, a preview of what is inside for everyone else.
export function PremiumGuide({ slug, sections, sample = false }: { slug: string; sections: readonly string[]; sample?: boolean }) {
  const { user, ready } = useSession();
  const read = useServerFn(readPremiumGuide);
  const query = useQuery({ queryKey: ['premium-guide', slug, user?.id ?? ''], queryFn: () => read({ data: { slug } }), enabled: !sample && ready && !!user, staleTime: 60000 });
  if (query.data?.access) return <aside className="premium-guide" aria-label="Premium guide">
    <div className="premium-badge"><Crown size={14}/>Premium guide</div><h2>The insider guide</h2>
    <div className="premium-sections">{query.data.sections.map((s) => <section key={s.key}><h3>{s.title}</h3><span className={`source-tag ${s.source}`}>{SOURCE_LABEL[s.source]}</span><p className="preserve-lines">{s.text}</p></section>)}</div>
  </aside>;
  const preview = premiumPreview(sample ? GUIDE_SECTION_KEYS : sections);
  const checking = !sample && (!ready || (!!user && query.isPending));
  return <aside className="premium-guide locked" aria-label="Premium guide preview">
    <div className="premium-badge"><Crown size={14}/>{sample ? 'Premium preview · example' : 'Premium preview'}</div>
    <h2>{sample ? 'What Premium members find in a guide' : 'The insider guide is for Premium members'}</h2>
    <ul className="premium-preview">{preview.map((s) => <li key={s.key}><Lock size={15}/><div><strong>{s.title}</strong><span>{s.teaser}</span></div></li>)}</ul>
    {checking ? <p role="status">Checking your membership…</p> : <Link to="/membership" className="cta-button">Unlock with Premium — from €9.99 a month <ArrowUpRight size={16}/></Link>}
  </aside>;
}
