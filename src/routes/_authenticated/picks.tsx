import { createFileRoute, Link } from '@tanstack/react-router';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { ArrowLeft, Plus } from 'lucide-react';
import { ownCountriesOptions, ownPicksOptions } from '@/lib/post-queries';
import { CoverField } from '@/components/cover-field';
import { removePick, savePick } from '@/lib/picks.functions';
import { PICK_KINDS, blankPick, kindConfig, pickSchema, priceLabel, type PickInput, type PickKind } from '@/lib/picks';
import { pageMeta } from '@/lib/page-meta';
import { LoadError, MissingStory } from '@/components/route-feedback';

export const Route = createFileRoute('/_authenticated/picks')({ loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(ownPicksOptions()), context.queryClient.ensureQueryData(ownCountriesOptions())]), head: () => ({ meta: [...pageMeta('Club recommendations', 'Add and edit your accommodation, activity and nightlife recommendations.').meta, { name: 'robots', content: 'noindex' }] }), component: Picks, errorComponent: LoadError, notFoundComponent: MissingStory });

const KINDS = Object.keys(PICK_KINDS) as PickKind[];

function Picks() {
  const { data } = useSuspenseQuery(ownPicksOptions());
  const { data: places } = useSuspenseQuery(ownCountriesOptions());
  const queryClient = useQueryClient();
  const save = useServerFn(savePick);
  const remove = useServerFn(removePick);
  const [kind, setKind] = useState<PickKind>('stay');
  const [pick, setPick] = useState<PickInput | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const refresh = () => Promise.all([queryClient.invalidateQueries({ queryKey: ['own-picks'] }), queryClient.invalidateQueries({ queryKey: ['picks'] }), queryClient.invalidateQueries({ queryKey: ['pick-counts'] }), queryClient.invalidateQueries({ queryKey: ['free-picks'] })]);
  const saving = useMutation({ mutationFn: save, onSuccess: async (result, vars) => { setPick((p) => (p ? { ...p, id: result.id } : p)); setMessage(vars.data.published ? 'Saved and published for Premium members.' : 'Saved as a private draft.'); await refresh(); }, onError: () => setError('This recommendation could not be saved. Please try again.') });
  const removing = useMutation({ mutationFn: remove, onSuccess: async () => { setPick(null); setMessage('Recommendation removed.'); await refresh(); }, onError: () => setError('This recommendation could not be removed.') });
  if (!data.allowed) return <main className="auth-page"><h1>This page is private.</h1><p>Only the club owner can add recommendations.</p><Link to="/" className="editor-button">Back to the club</Link></main>;
  const config = kindConfig(kind);
  const list = data.picks.filter((p) => p.kind === kind);
  const edit = <K extends keyof PickInput>(key: K, value: PickInput[K]) => setPick((p) => (p ? { ...p, [key]: value } : p));
  const number = (value: string) => (value.trim() === '' || Number.isNaN(Number(value)) ? null : Number(value));
  function submit(published: boolean) {
    if (!pick) return;
    setError(''); setMessage('');
    const parsed = pickSchema.safeParse({ ...pick, published });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? 'Check the fields.'); return; }
    setPick(parsed.data);
    saving.mutate({ data: parsed.data });
  }
  function start(next: PickInput) { setPick(next); setMessage(''); setError(''); }
  return <main className="page-container studio">
    <div className="section-heading"><div><div className="eyebrow">Premium content</div><h1>Club recommendations</h1></div><Link to="/studio" className="text-link"><ArrowLeft size={15}/>Writing studio</Link></div>
    {places.destinations.length === 0 && <p role="status" className="editor-error">Add a destination first: every recommendation is attached to one. <Link to="/places" className="text-link">Countries & destinations</Link></p>}
    <p className="studio-intro">Add the places to stay, restaurants, activities, tickets, city passes, nightlife venues, hidden gems and tourist-trap advice you recommend. Only enter prices you know: mark them as estimated when they are, and leave the price empty if you are not sure. Say whether each one is your own experience or something you researched.</p>
    <div className="compare-tabs" role="group" aria-label="Type of recommendation">{KINDS.map((k) => <button key={k} type="button" className="editor-button secondary" aria-pressed={kind === k} onClick={() => { setKind(k); setPick(null); }}>{kindConfig(k).label}</button>)}</div>
    <div className="studio-layout">
      <aside className="studio-sidebar"><button className="editor-button" onClick={() => start(blankPick(kind))}><Plus size={16}/>New {config.singular}</button><h2>{config.label} <span>{list.length}</span></h2>{!list.length && <p>Nothing here yet.</p>}{list.map((item) => <div className="draft-item" key={item.id}><button onClick={() => start(item)} className={pick?.id === item.id ? 'selected' : ''}><span>{item.name}</span><small>{item.city || 'No destination'} · {item.published ? 'Published' : 'Private draft'} · {priceLabel(item, '')}</small></button></div>)}</aside>
      <section className="studio-editor">
        {message && <p role="status" className="editor-success">{message}</p>}{error && <p role="alert" className="editor-error">{error}</p>}
        {pick ? <>
          <div className="editor-top"><span className="eyebrow">{pick.id ? 'Edit recommendation' : `New ${config.singular}`}</span><span className="status-tag">{pick.published ? 'Published' : 'Private draft'}</span></div>
          <label className="editor-label">Name<input value={pick.name} onChange={(e) => edit('name', e.target.value)} maxLength={160}/></label>
          <div className="editor-fields">
            <label className="editor-label">Destination<select value={pick.destination_id} onChange={(e) => edit('destination_id', e.target.value)}><option value="">Choose a destination</option>{places.countries.map((c) => { const inside = places.destinations.filter((d) => d.country_id === c.id); return inside.length ? <optgroup key={c.id} label={c.name}>{inside.map((d) => <option key={d.id} value={d.id}>{d.name}{d.published ? '' : ' (draft)'}</option>)}</optgroup> : null; })}</select></label>
            <label className="editor-label">{config.areaLabel}<input value={pick.area} onChange={(e) => edit('area', e.target.value)} maxLength={160}/></label>
          </div>
          <label className="editor-label">Group<select value={pick.category} onChange={(e) => edit('category', e.target.value)}><option value="">Choose a group</option>{config.categories.map((c) => <option key={c}>{c}</option>)}</select></label>
          {config.tags.length > 0 && <fieldset className="tag-choices"><legend>Labels</legend>{config.tags.map((t) => <label key={t}><input type="checkbox" checked={pick.tags.includes(t)} onChange={() => edit('tags', pick.tags.includes(t) ? pick.tags.filter((x) => x !== t) : [...pick.tags, t])}/>{t}</label>)}</fieldset>}
          <div className="editor-fields">
            <label className="editor-label">{config.priceLabel}<input inputMode="decimal" value={pick.price ?? ''} onChange={(e) => edit('price', number(e.target.value))} placeholder="Leave empty if unknown"/></label>
            <label className="editor-label">Currency<input value={pick.currency} onChange={(e) => edit('currency', e.target.value.toUpperCase().slice(0, 3))} maxLength={3}/></label>
            <label className="editor-label">This price is<select value={pick.price_estimated ? 'estimated' : 'exact'} onChange={(e) => edit('price_estimated', e.target.value === 'estimated')}><option value="estimated">An estimate</option><option value="exact">The price I paid or checked</option></select></label>
          </div>
          <label className="editor-label">{config.summaryLabel}<textarea rows={3} value={pick.summary} onChange={(e) => edit('summary', e.target.value)} maxLength={3000}/></label>
          <div className="editor-fields">{config.details.map((d) => <label className="editor-label" key={d.key}>{d.label}{d.options ? <select value={pick.details[d.key] ?? ''} onChange={(e) => edit('details', { ...pick.details, [d.key]: e.target.value })}><option value="">Not set</option>{d.options.map((o) => <option key={o}>{o}</option>)}</select> : <input value={pick.details[d.key] ?? ''} onChange={(e) => edit('details', { ...pick.details, [d.key]: e.target.value })} placeholder={d.placeholder} maxLength={300}/>}</label>)}</div>
          <div className="editor-fields">
            <label className="editor-label">This recommendation is<select value={pick.source} onChange={(e) => edit('source', e.target.value === 'personal' ? 'personal' : 'researched')}><option value="personal">My personal experience</option><option value="researched">Researched, not visited myself</option></select></label>
            <label className="editor-label">My rating (1–5)<input inputMode="decimal" value={pick.rating ?? ''} onChange={(e) => edit('rating', number(e.target.value))} placeholder="Leave empty if not rated"/></label>
            <label className="editor-label">Recommended booking provider<input value={pick.provider} onChange={(e) => edit('provider', e.target.value)} placeholder="e.g. the venue’s own site" maxLength={120}/></label>
          </div>
          <label className="editor-label">{pick.source === 'personal' ? 'My experience and honest recommendation' : 'Why it is recommended'}<textarea rows={4} value={pick.experience} onChange={(e) => edit('experience', e.target.value)} maxLength={5000}/></label>
          <label className="editor-label">Who can see it once published<select value={pick.is_free ? 'free' : 'premium'} onChange={(e) => edit('is_free', e.target.value === 'free')}><option value="premium">Premium members only</option><option value="free">Everyone (free preview)</option></select></label>
          {kind !== 'activity' && <><div className="editor-fields">
            <label className="editor-label">Address<input value={pick.address} onChange={(e) => edit('address', e.target.value)} maxLength={300}/></label>
            <label className="editor-label">Latitude (for the map)<input inputMode="decimal" value={pick.latitude ?? ''} onChange={(e) => edit('latitude', number(e.target.value))} placeholder="e.g. 38.7139"/></label>
            <label className="editor-label">Longitude (for the map)<input inputMode="decimal" value={pick.longitude ?? ''} onChange={(e) => edit('longitude', number(e.target.value))} placeholder="e.g. -9.1394"/></label>
          </div>
          <label className="editor-label">Website<input type="url" value={pick.website} onChange={(e) => edit('website', e.target.value)} placeholder="https://" maxLength={600}/></label></>}
          <CoverField label="Photo" value={pick.cover_image} onChange={(path) => edit('cover_image', path)}/>
          <label className="editor-label">Last verified (the day you last checked the price and link)<input type="date" value={pick.verified_at} onChange={(e) => edit('verified_at', e.target.value)}/></label>
          <label className="editor-label">Direct booking link<input type="url" value={pick.booking_url} onChange={(e) => edit('booking_url', e.target.value)} placeholder="https://" maxLength={600}/></label>
          <div className="editor-save">{pick.id && <button className="editor-button secondary" disabled={removing.isPending} onClick={() => pick.id && removing.mutate({ data: { id: pick.id, kind: pick.kind } })}>Remove</button>}<button className="editor-button secondary" disabled={saving.isPending} onClick={() => submit(false)}>{saving.isPending ? 'Saving…' : 'Save private draft'}</button><button className="editor-button" disabled={saving.isPending} onClick={() => submit(true)}>{saving.isPending ? 'Saving…' : 'Publish for members'}</button></div>
        </> : <div className="editor-empty"><h2>Your recommendations</h2><p>Choose one to edit, or add a new {config.singular}.</p><button className="editor-button" onClick={() => start(blankPick(kind))}><Plus size={16}/>New {config.singular}</button></div>}
      </section>
    </div>
  </main>;
}
