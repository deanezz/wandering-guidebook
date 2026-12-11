import { createFileRoute, Link } from '@tanstack/react-router';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { ArrowLeft, Plus } from 'lucide-react';
import { ownCountriesOptions } from '@/lib/post-queries';
import { removeCountry, removeDestination, saveCountry, saveDestination } from '@/lib/countries.functions';
import { CONTINENTS, DESTINATION_TYPES, DESTINATION_TYPE_LABEL, TRAVEL_STYLES, countrySchema, destinationSchema, flagFromCode, type CountryInput, type DestinationInput } from '@/lib/countries';
import { pageMeta } from '@/lib/page-meta';
import { LoadError, MissingStory } from '@/components/route-feedback';
import { CoverField } from '@/components/cover-field';

export const Route = createFileRoute('/_authenticated/places')({ loader: ({ context }) => context.queryClient.ensureQueryData(ownCountriesOptions()), head: () => ({ meta: [...pageMeta('Countries and destinations', 'Add and edit the countries and destinations of your travel club.').meta, { name: 'robots', content: 'noindex' }] }), component: Places, errorComponent: LoadError, notFoundComponent: MissingStory });

type PlaceDraft = Omit<DestinationInput, 'average_daily_budget'> & { budget: string };
const blankCountry: CountryInput = { name: '', country_code: '', continent: 'Europe', overview: '', best_time: '', cover_image: '', styles: [], published: true };
const blankPlace = (countryId: string): PlaceDraft => ({ country_id: countryId, name: '', destination_type: 'city', description: '', cover_image: '', best_time_to_visit: '', budget: '', currency: 'EUR', published: false });

function Places() {
  const { data } = useSuspenseQuery(ownCountriesOptions());
  const queryClient = useQueryClient();
  const save = useServerFn(saveCountry);
  const remove = useServerFn(removeCountry);
  const savePlace = useServerFn(saveDestination);
  const removePlace = useServerFn(removeDestination);
  const [draft, setDraft] = useState<CountryInput | null>(null);
  const [place, setPlace] = useState<PlaceDraft | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const refresh = () => Promise.all([queryClient.invalidateQueries({ queryKey: ['own-countries'] }), queryClient.invalidateQueries({ queryKey: ['countries'] }), queryClient.invalidateQueries({ queryKey: ['destination'] })]);
  const failed = (text: string) => () => setError(text);
  const saving = useMutation({ mutationFn: save, onSuccess: async (result) => { if (!result.ok) { setError(result.error); return; } setDraft((d) => (d ? { ...d, id: result.id } : d)); setMessage('Country saved.'); await refresh(); }, onError: failed('This country could not be saved. Please try again.') });
  const removing = useMutation({ mutationFn: remove, onSuccess: async (result) => { if (!result.ok) { setError(result.error); return; } setDraft(null); setPlace(null); setMessage('Country removed.'); await refresh(); }, onError: failed('This country could not be removed.') });
  const savingPlace = useMutation({ mutationFn: savePlace, onSuccess: async (result, vars) => { if (!result.ok) { setError(result.error); return; } setPlace((p) => (p ? { ...p, id: result.id } : p)); setMessage(vars.data.published ? 'Destination saved and published.' : 'Destination saved as a draft. Only you can see it.'); await refresh(); }, onError: failed('This destination could not be saved. Please try again.') });
  const removingPlace = useMutation({ mutationFn: removePlace, onSuccess: async (result) => { if (!result.ok) { setError(result.error); return; } setPlace(null); setMessage('Destination removed.'); await refresh(); }, onError: failed('This destination could not be removed.') });
  if (!data.allowed) return <main className="auth-page"><h1>This page is private.</h1><p>Only the club owner can edit countries.</p><Link to="/" className="editor-button">Back to the club</Link></main>;

  const clear = () => { setMessage(''); setError(''); };
  const start = (next: CountryInput) => { setDraft(next); setPlace(null); clear(); };
  const places = draft?.id ? data.destinations.filter((d) => d.country_id === draft.id) : [];
  function submit() {
    if (!draft) return;
    clear();
    const parsed = countrySchema.safeParse(draft);
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? 'Check the fields.'); return; }
    saving.mutate({ data: parsed.data });
  }
  function submitPlace(published: boolean) {
    if (!place) return;
    clear();
    const { budget, ...fields } = place;
    const amount = budget.trim() === '' ? null : Number(budget.replace(',', '.'));
    if (amount !== null && !Number.isFinite(amount)) { setError('Enter the daily budget as a number, or leave it empty.'); return; }
    const parsed = destinationSchema.safeParse({ ...fields, average_daily_budget: amount, published });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? 'Check the fields.'); return; }
    setPlace({ ...place, published });
    savingPlace.mutate({ data: parsed.data });
  }

  return <main className="page-container studio">
    <div className="section-heading"><div><div className="eyebrow">Content manager</div><h1>Countries & destinations</h1></div><Link to="/studio" className="text-link"><ArrowLeft size={15}/>Writing studio</Link></div>
    <p className="studio-intro">Choose a country, then add the cities, islands and regions you visited inside it. Each destination gets its own page, and guides and recommendations are gathered under it.</p>
    <div className="studio-layout">
      <aside className="studio-sidebar"><button className="editor-button" onClick={() => start({ ...blankCountry })}><Plus size={16}/>New country</button><h2>Your countries <span>{data.countries.length}</span></h2>{data.countries.map((c) => { const n = data.destinations.filter((d) => d.country_id === c.id).length; return <div className="draft-item" key={c.id}><button className={draft?.id === c.id ? 'selected' : ''} onClick={() => start({ id: c.id, name: c.name, country_code: c.country_code, continent: CONTINENTS.find((x) => x === c.continent) ?? 'Europe', overview: c.overview, best_time: c.best_time, cover_image: c.cover_image, styles: TRAVEL_STYLES.filter((s) => c.styles.includes(s)), published: c.published })}><span>{c.flag} {c.name}</span><small>{c.published ? 'Shown' : 'Hidden'} · {n} {n === 1 ? 'destination' : 'destinations'}</small></button></div>; })}</aside>
      <section className="studio-editor">
        {message && <p role="status" className="editor-success">{message}</p>}{error && <p role="alert" className="editor-error">{error}</p>}
        {draft ? <>
          <h2 className="editor-part">{draft.id ? `${flagFromCode(draft.country_code)} ${draft.name}`.trim() : 'New country'}</h2>
          <div className="editor-fields">
            <label className="editor-label">Country<input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} maxLength={80}/></label>
            <label className="editor-label">Country code (sets the flag)<input value={draft.country_code} onChange={(e) => setDraft({ ...draft, country_code: e.target.value.toUpperCase() })} maxLength={2} placeholder="PT"/></label>
            <label className="editor-label">Continent<select value={draft.continent} onChange={(e) => setDraft({ ...draft, continent: CONTINENTS.find((c) => c === e.target.value) ?? 'Europe' })}>{CONTINENTS.map((c) => <option key={c}>{c}</option>)}</select></label>
          </div>
          <label className="editor-label">Visibility<select value={draft.published ? 'shown' : 'hidden'} onChange={(e) => setDraft({ ...draft, published: e.target.value === 'shown' })}><option value="shown">Published — shown on the site</option><option value="hidden">Unpublished — hidden</option></select></label>
          <CoverField label="Country cover photo" value={draft.cover_image} onChange={(path) => setDraft((d) => (d ? { ...d, cover_image: path } : d))}/>
          <label className="editor-label">Description<textarea rows={6} value={draft.overview} onChange={(e) => setDraft({ ...draft, overview: e.target.value })} maxLength={4000}/></label>
          <label className="editor-label">Best time to visit<textarea rows={3} value={draft.best_time} onChange={(e) => setDraft({ ...draft, best_time: e.target.value })} maxLength={1000}/></label>
          <fieldset className="tag-choices"><legend>Travel styles</legend>{TRAVEL_STYLES.map((s) => <label key={s}><input type="checkbox" checked={draft.styles.includes(s)} onChange={() => setDraft({ ...draft, styles: draft.styles.includes(s) ? draft.styles.filter((x) => x !== s) : [...draft.styles, s] })}/>{s}</label>)}</fieldset>
          <div className="editor-save">{draft.id && <button className="editor-button secondary" disabled={removing.isPending} onClick={() => draft.id && removing.mutate({ data: { id: draft.id } })}>Remove country</button>}<button className="editor-button" disabled={saving.isPending} onClick={submit}>{saving.isPending ? 'Saving…' : 'Save country'}</button></div>

          <section className="editor-places" aria-labelledby="places-title">
            <div className="section-heading"><h2 id="places-title" className="editor-part">Destinations in {draft.name || 'this country'}</h2>{draft.id && <button className="editor-button secondary" onClick={() => { if (draft.id) { setPlace(blankPlace(draft.id)); clear(); } }}><Plus size={16}/>Add destination</button>}</div>
            {!draft.id ? <p className="quiet">Save the country first, then add its destinations.</p> : <>
              {places.length === 0 && !place && <p className="quiet">No destinations yet. Add the first city, island or region you visited here.</p>}
              {places.length > 0 && <ul className="place-list">{places.map((d) => <li key={d.id}><button className={place?.id === d.id ? 'selected' : ''} onClick={() => { setPlace({ id: d.id, country_id: d.country_id, name: d.name, destination_type: DESTINATION_TYPES.find((t) => t === d.destination_type) ?? 'city', description: d.description, cover_image: d.cover_image, best_time_to_visit: d.best_time_to_visit, budget: d.average_daily_budget === null ? '' : String(d.average_daily_budget), currency: d.currency, published: d.published }); clear(); }}><span>{d.name}</span><small>{DESTINATION_TYPE_LABEL[DESTINATION_TYPES.find((t) => t === d.destination_type) ?? 'city']} · {d.published ? 'Published' : 'Draft'}</small></button></li>)}</ul>}
              {place && <div className="place-form">
                <h3>{place.id ? `Edit ${place.name}` : 'New destination'}</h3>
                <div className="editor-fields">
                  <label className="editor-label">Destination name<input value={place.name} onChange={(e) => setPlace({ ...place, name: e.target.value })} maxLength={80} placeholder="e.g. Lisbon"/></label>
                  <label className="editor-label">Type<select value={place.destination_type} onChange={(e) => setPlace({ ...place, destination_type: DESTINATION_TYPES.find((t) => t === e.target.value) ?? 'city' })}>{DESTINATION_TYPES.map((t) => <option key={t} value={t}>{DESTINATION_TYPE_LABEL[t]}</option>)}</select></label>
                </div>
                <CoverField label="Destination cover photo" value={place.cover_image} onChange={(path) => setPlace((p) => (p ? { ...p, cover_image: path } : p))}/>
                <label className="editor-label">Description<textarea rows={5} value={place.description} onChange={(e) => setPlace({ ...place, description: e.target.value })} maxLength={4000}/></label>
                <label className="editor-label">Best time to visit<textarea rows={3} value={place.best_time_to_visit} onChange={(e) => setPlace({ ...place, best_time_to_visit: e.target.value })} maxLength={1000}/></label>
                <div className="editor-fields">
                  <label className="editor-label">Average daily budget (leave empty if unsure)<input inputMode="decimal" value={place.budget} onChange={(e) => setPlace({ ...place, budget: e.target.value })} placeholder="e.g. 60"/></label>
                  <label className="editor-label">Currency<input value={place.currency} onChange={(e) => setPlace({ ...place, currency: e.target.value.toUpperCase() })} maxLength={3}/></label>
                </div>
                <p className="quiet">{place.id ? (place.published ? 'This destination is published.' : 'This destination is a draft. Only you can see it.') : 'A new destination starts as a draft until you publish it.'}</p>
                <div className="editor-save">
                  {place.id && <button className="editor-button secondary" disabled={removingPlace.isPending} onClick={() => place.id && removingPlace.mutate({ data: { id: place.id } })}>Delete</button>}
                  <button className="editor-button secondary" disabled={savingPlace.isPending} onClick={() => submitPlace(false)}>{place.published ? 'Unpublish' : 'Save draft'}</button>
                  <button className="editor-button" disabled={savingPlace.isPending} onClick={() => submitPlace(true)}>{place.published ? 'Save changes' : 'Publish'}</button>
                </div>
              </div>}
            </>}
          </section>
        </> : <div className="editor-empty"><h2>Your countries</h2><p>Choose a country to edit it and manage its destinations, or add a new one.</p><button className="editor-button" onClick={() => start({ ...blankCountry })}><Plus size={16}/>New country</button></div>}
      </section>
    </div>
  </main>;
}
