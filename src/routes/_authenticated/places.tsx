import { createFileRoute, Link } from '@tanstack/react-router';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { ArrowLeft, Plus } from 'lucide-react';
import { ownCountriesOptions } from '@/lib/post-queries';
import { removeCountry, saveCountry } from '@/lib/countries.functions';
import { CONTINENTS, TRAVEL_STYLES, countrySchema, type CountryInput } from '@/lib/countries';
import { pageMeta } from '@/lib/page-meta';
import { LoadError, MissingStory } from '@/components/route-feedback';

export const Route = createFileRoute('/_authenticated/places')({ loader: ({ context }) => context.queryClient.ensureQueryData(ownCountriesOptions()), head: () => ({ meta: [...pageMeta('Countries', 'Add and edit the countries of your travel club.').meta, { name: 'robots', content: 'noindex' }] }), component: Places, errorComponent: LoadError, notFoundComponent: MissingStory });

type Draft = Omit<CountryInput, 'cities'> & { cities: string };
const blank: Draft = { name: '', continent: 'Europe', overview: '', best_time: '', cities: '', styles: [], published: true };

function Places() {
  const { data } = useSuspenseQuery(ownCountriesOptions());
  const queryClient = useQueryClient();
  const save = useServerFn(saveCountry);
  const remove = useServerFn(removeCountry);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const refresh = () => Promise.all([queryClient.invalidateQueries({ queryKey: ['own-countries'] }), queryClient.invalidateQueries({ queryKey: ['countries'] })]);
  const saving = useMutation({ mutationFn: save, onSuccess: async (result) => { if (!result.ok) { setError(result.error); return; } setDraft((d) => (d ? { ...d, id: result.id } : d)); setMessage('Country saved.'); await refresh(); }, onError: () => setError('This country could not be saved. Please try again.') });
  const removing = useMutation({ mutationFn: remove, onSuccess: async () => { setDraft(null); setMessage('Country removed.'); await refresh(); }, onError: () => setError('This country could not be removed.') });
  if (!data.allowed) return <main className="auth-page"><h1>This page is private.</h1><p>Only the club owner can edit countries.</p><Link to="/" className="editor-button">Back to the club</Link></main>;
  const start = (next: Draft) => { setDraft(next); setMessage(''); setError(''); };
  function submit() {
    if (!draft) return;
    setError(''); setMessage('');
    const parsed = countrySchema.safeParse({ ...draft, cities: draft.cities.split(',').map((c) => c.trim()).filter(Boolean) });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? 'Check the fields.'); return; }
    saving.mutate({ data: parsed.data });
  }
  return <main className="page-container studio">
    <div className="section-heading"><div><div className="eyebrow">Destinations</div><h1>Countries</h1></div><Link to="/studio" className="text-link"><ArrowLeft size={15}/>Writing studio</Link></div>
    <p className="studio-intro">Each country gets its own page. Add the overview, the best time to visit, the cities you visited and the travel styles it suits. Guides and recommendations appear on a country’s page automatically when their country name matches.</p>
    <div className="studio-layout">
      <aside className="studio-sidebar"><button className="editor-button" onClick={() => start({ ...blank })}><Plus size={16}/>New country</button><h2>Your countries <span>{data.countries.length}</span></h2>{data.countries.map((c) => <div className="draft-item" key={c.id}><button className={draft?.id === c.id ? 'selected' : ''} onClick={() => start({ id: c.id, name: c.name, continent: CONTINENTS.find((x) => x === c.continent) ?? 'Europe', overview: c.overview, best_time: c.best_time, cities: c.cities.join(', '), styles: TRAVEL_STYLES.filter((s) => c.styles.includes(s)), published: c.published })}><span>{c.name}</span><small>{c.continent} · {c.published ? 'Shown' : 'Hidden'}{c.overview ? '' : ' · no overview yet'}</small></button></div>)}</aside>
      <section className="studio-editor">
        {message && <p role="status" className="editor-success">{message}</p>}{error && <p role="alert" className="editor-error">{error}</p>}
        {draft ? <>
          <div className="editor-fields">
            <label className="editor-label">Country<input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} maxLength={80}/></label>
            <label className="editor-label">Continent<select value={draft.continent} onChange={(e) => setDraft({ ...draft, continent: CONTINENTS.find((c) => c === e.target.value) ?? 'Europe' })}>{CONTINENTS.map((c) => <option key={c}>{c}</option>)}</select></label>
            <label className="editor-label">Visibility<select value={draft.published ? 'shown' : 'hidden'} onChange={(e) => setDraft({ ...draft, published: e.target.value === 'shown' })}><option value="shown">Shown on the site</option><option value="hidden">Hidden</option></select></label>
          </div>
          <label className="editor-label">Destination overview<textarea rows={6} value={draft.overview} onChange={(e) => setDraft({ ...draft, overview: e.target.value })} maxLength={4000}/></label>
          <label className="editor-label">Best time to visit<textarea rows={3} value={draft.best_time} onChange={(e) => setDraft({ ...draft, best_time: e.target.value })} maxLength={1000}/></label>
          <label className="editor-label">Cities I have visited (separate with commas)<input value={draft.cities} onChange={(e) => setDraft({ ...draft, cities: e.target.value })} placeholder="e.g. Lisbon, Porto, Lagos"/></label>
          <fieldset className="tag-choices"><legend>Travel styles</legend>{TRAVEL_STYLES.map((s) => <label key={s}><input type="checkbox" checked={draft.styles.includes(s)} onChange={() => setDraft({ ...draft, styles: draft.styles.includes(s) ? draft.styles.filter((x) => x !== s) : [...draft.styles, s] })}/>{s}</label>)}</fieldset>
          <div className="editor-save">{draft.id && <button className="editor-button secondary" disabled={removing.isPending} onClick={() => draft.id && removing.mutate({ data: { id: draft.id } })}>Remove country</button>}<button className="editor-button" disabled={saving.isPending} onClick={submit}>{saving.isPending ? 'Saving…' : 'Save country'}</button></div>
        </> : <div className="editor-empty"><h2>Your countries</h2><p>Choose a country to edit, or add a new one.</p><button className="editor-button" onClick={() => start({ ...blank })}><Plus size={16}/>New country</button></div>}
      </section>
    </div>
  </main>;
}
