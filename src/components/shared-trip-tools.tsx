import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Download, FileText, Plus, Receipt, Trash2, Upload, Wallet } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import './shared-trip-tools.css';

type Person = { trip_id: string; user_id: string; role: string; display_name: string };
type Expense = { id: string; trip_id: string; description: string; amount_minor: number; paid_by: string; split_between: string[]; spent_on: string | null; version: number; created_at: string };
type Booking = { id: string; trip_id: string; type: string; provider: string; reference: string; status: string; booking_date: string | null; link: string; notes: string; version: number };
type DocumentRow = { id: string; trip_id: string; path: string; name: string; mime_type: string; size_bytes: number; uploaded_by: string; created_at: string };
type Props = { tripId: string; userId: string; members: Person[]; canEdit: boolean; currency: string; syncKey: number };

const bookingTypes = ['Flight','Accommodation','Train','Ferry','Car rental','Activity','Restaurant','Transfer','Other'];
const allowedMime = ['application/pdf','image/jpeg','image/png','image/webp'];
const money = (minor: number, currency: string) => new Intl.NumberFormat(undefined,{style:'currency',currency}).format(minor / 100);
// Database details never reach the page; a traveller sees what happened and what to do next.
const safeError = (message: string) => message.includes('TRIP_CONFLICT') ? 'Someone else changed this at the same time. The latest version is now shown — please try again.' : /row-level security|permission denied/i.test(message) ? 'You do not have permission to do that on this trip.' : /member/i.test(message) ? 'Everyone in an expense must be a traveller on this trip.' : 'That could not be saved. Please check your connection and try again.';

export function SharedTripTools({ tripId, userId, members, canEdit, currency, syncKey }: Props) {
  const [tab,setTab] = useState<'expenses'|'bookings'|'documents'>('expenses');
  const [expenses,setExpenses] = useState<Expense[]>([]);
  const [bookings,setBookings] = useState<Booking[]>([]);
  const [documents,setDocuments] = useState<DocumentRow[]>([]);
  const [error,setError] = useState('');
  const [notice,setNotice] = useState('');
  const [busy,setBusy] = useState(false);
  const [expenseDraft,setExpenseDraft] = useState({description:'',amount:'',paid_by:userId,spent_on:'',split_between:members.map(m=>m.user_id)});
  const [bookingDraft,setBookingDraft] = useState({type:'Flight',provider:'',reference:'',status:'Booked',booking_date:'',link:'',notes:''});

  async function refresh() {
    const [e,b,d] = await Promise.all([
      supabase.from('trip_expenses').select('*').eq('trip_id',tripId).order('created_at',{ascending:false}),
      supabase.from('trip_bookings').select('*').eq('trip_id',tripId).order('booking_date',{ascending:true}),
      supabase.from('trip_documents').select('*').eq('trip_id',tripId).order('created_at',{ascending:false}),
    ]);
    if(e.error || b.error || d.error) setError('The expenses, bookings and documents could not be loaded. Please try again.');
    else {setExpenses((e.data??[]) as Expense[]);setBookings((b.data??[]) as Booking[]);setDocuments((d.data??[]) as DocumentRow[]);}
  }
  // The trip page listens for live changes and bumps syncKey; this panel reloads whenever it does.
  useEffect(()=>{void refresh();},[tripId,syncKey]);
  useEffect(()=>{setExpenseDraft(v=>({...v,paid_by:userId,split_between:members.map(m=>m.user_id)}));},[userId,members.length]);

  const totals = useMemo(()=>{
    const result:Record<string,number>={};
    members.forEach(m=>result[m.user_id]=0);
    expenses.forEach(e=>{
      const shares=e.split_between.length;
      if(!shares)return;
      const base=Math.floor(e.amount_minor/shares),remainder=e.amount_minor-base*shares;
      e.split_between.forEach((id,index)=>{result[id]=(result[id]??0)-base-(index<remainder?1:0);});
      result[e.paid_by]=(result[e.paid_by]??0)+e.amount_minor;
    });
    return result;
  },[expenses,members]);

  async function addExpense(event:FormEvent){
    event.preventDefault();
    const amount=Number(expenseDraft.amount);
    if(!expenseDraft.description.trim()||!Number.isFinite(amount)||amount<=0||!expenseDraft.split_between.length){setError('Enter a description, a positive amount and at least one traveller to split with.');return;}
    const minor=Math.round(amount*100);
    if(!Number.isSafeInteger(minor)||minor>100000000000){setError('Amount is too large.');return;}
    setBusy(true);setError('');
    const {error:e}=await supabase.from('trip_expenses').insert({trip_id:tripId,description:expenseDraft.description.trim(),amount_minor:minor,paid_by:expenseDraft.paid_by,split_between:expenseDraft.split_between,spent_on:expenseDraft.spent_on||null,created_by:userId});
    if(e)setError(safeError(e.message));else{setExpenseDraft(v=>({...v,description:'',amount:'',spent_on:''}));setNotice('Expense shared with the group.');await refresh();}
    setBusy(false);
  }
  async function removeExpense(item:Expense){const {error:e}=await supabase.from('trip_expenses').delete().eq('id',item.id);if(e)setError(safeError(e.message));else await refresh();}
  async function addBooking(event:FormEvent){
    event.preventDefault();
    if(!bookingDraft.provider.trim()&&!bookingDraft.reference.trim()){setError('Add a provider or booking reference.');return;}
    if(bookingDraft.link&&!/^https:\/\//i.test(bookingDraft.link)){setError('Booking links must start with https://');return;}
    setBusy(true);setError('');
    const {error:e}=await supabase.from('trip_bookings').insert({...bookingDraft,trip_id:tripId,booking_date:bookingDraft.booking_date||null,created_by:userId});
    if(e)setError(safeError(e.message));else{setBookingDraft({type:'Flight',provider:'',reference:'',status:'Booked',booking_date:'',link:'',notes:''});setNotice('Booking added to the shared trip.');await refresh();}
    setBusy(false);
  }
  async function changeBooking(item:Booking,status:string){
    const {data,error:e}=await supabase.from('trip_bookings').update({status}).eq('id',item.id).eq('version',item.version).select('id');
    if(e)setError(safeError(e.message));else if(!data?.length)setError(safeError('TRIP_CONFLICT'));
    await refresh();
  }
  async function removeBooking(item:Booking){const {error:e}=await supabase.from('trip_bookings').delete().eq('id',item.id);if(e)setError(safeError(e.message));else await refresh();}
  async function uploadDocument(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    const form=event.currentTarget, input=form.elements.namedItem('document') as HTMLInputElement, file=input.files?.[0];
    if(!file)return;
    if(!allowedMime.includes(file.type)){setError('Only PDF, JPEG, PNG and WebP files are allowed.');return;}
    if(file.size<=0||file.size>10*1024*1024){setError('Files must be smaller than 10 MB.');return;}
    setBusy(true);setError('');
    const path=tripId+'/'+crypto.randomUUID()+'-'+file.name.replace(/[^a-zA-Z0-9._-]/g,'_').slice(-120);
    const {error:uploadError}=await supabase.storage.from('trip-documents').upload(path,file,{contentType:file.type,upsert:false});
    if(uploadError){setError('The file could not be uploaded. Please try again.');setBusy(false);return;}
    const {error:insertError}=await supabase.from('trip_documents').insert({trip_id:tripId,path,name:file.name.slice(0,200),mime_type:file.type,size_bytes:file.size,uploaded_by:userId});
    if(insertError){await supabase.storage.from('trip-documents').remove([path]);setError(safeError(insertError.message));}
    else{input.value='';setNotice('Document uploaded securely to this trip.');await refresh();}
    setBusy(false);
  }
  async function openDocument(doc:DocumentRow){
    const {data,error:e}=await supabase.storage.from('trip-documents').createSignedUrl(doc.path,60);
    if(e||!data?.signedUrl){setError('Could not create a secure download link. Please try again.');return;}
    const link=document.createElement('a');link.href=data.signedUrl;link.target='_blank';link.rel='noopener noreferrer';link.click();
  }
  async function removeDocument(doc:DocumentRow){
    const {error:storageError}=await supabase.storage.from('trip-documents').remove([doc.path]);
    if(storageError){setError('The file could not be removed. Please try again.');return;}
    const {error:e}=await supabase.from('trip_documents').delete().eq('id',doc.id);
    if(e)setError(safeError(e.message));else await refresh();
  }

  return <section className="shared-tools">
    <div className="shared-tools-tabs" role="tablist" aria-label="Shared trip finances and records">
      <button type="button" role="tab" aria-selected={tab==='expenses'} className={tab==='expenses'?'active':''} onClick={()=>setTab('expenses')}><Wallet size={16}/> Expenses & splits</button>
      <button type="button" role="tab" aria-selected={tab==='bookings'} className={tab==='bookings'?'active':''} onClick={()=>setTab('bookings')}><Receipt size={16}/> Bookings</button>
      <button type="button" role="tab" aria-selected={tab==='documents'} className={tab==='documents'?'active':''} onClick={()=>setTab('documents')}><FileText size={16}/> Documents</button>
    </div>
    {error&&<p className="shared-alert" role="alert">{error}</p>}{notice&&<p className="shared-notice" role="status">{notice}</p>}
    {tab==='expenses'&&<div className="shared-tool-content">
      <div className="shared-tool-heading"><div><span className="eyebrow">GROUP WALLET</span><h3>Who owes what</h3><p>Expenses are split equally between the selected travellers. Balances are estimates for settling up, not payments.</p></div><strong>{money(expenses.reduce((s,e)=>s+e.amount_minor,0),currency)}</strong></div>
      <div className="shared-balance-grid">{members.map(m=><div className="shared-balance" key={m.user_id}><span>{m.display_name||'Traveller'}</span><strong className={(totals[m.user_id]??0)>=0?'positive':'negative'}>{(totals[m.user_id]??0)>=0?'+':''}{money(totals[m.user_id]??0,currency)}</strong><small>{(totals[m.user_id]??0)>=0?'Net paid':'Net owed'}</small></div>)}</div>
      {canEdit&&<form className="shared-tool-form" onSubmit={addExpense}><h4><Plus size={15}/> Add an expense</h4><div className="shared-tool-fields"><label>Description<input required maxLength={160} value={expenseDraft.description} onChange={e=>setExpenseDraft({...expenseDraft,description:e.target.value})} placeholder="Dinner, taxi, tickets…"/></label><label>Amount ({currency})<input required type="number" min="0.01" step="0.01" value={expenseDraft.amount} onChange={e=>setExpenseDraft({...expenseDraft,amount:e.target.value})}/></label><label>Paid by<select value={expenseDraft.paid_by} onChange={e=>setExpenseDraft({...expenseDraft,paid_by:e.target.value})}>{members.map(m=><option key={m.user_id} value={m.user_id}>{m.display_name||'Traveller'}</option>)}</select></label><label>Date<input type="date" value={expenseDraft.spent_on} onChange={e=>setExpenseDraft({...expenseDraft,spent_on:e.target.value})}/></label></div><fieldset className="shared-split-picker"><legend>Split equally between</legend>{members.map(m=><label key={m.user_id}><input type="checkbox" checked={expenseDraft.split_between.includes(m.user_id)} onChange={e=>setExpenseDraft(v=>({...v,split_between:e.target.checked?[...v.split_between,m.user_id]:v.split_between.filter(id=>id!==m.user_id)}))}/>{m.display_name||'Traveller'}</label>)}</fieldset><button className="shared-primary" disabled={busy||!members.length}><Plus size={14}/> Save expense</button></form>}
      <div className="shared-record-list">{expenses.length?expenses.map(e=><article className="shared-record" key={e.id}><div><strong>{e.description}</strong><p>{money(e.amount_minor,currency)} · Paid by {members.find(m=>m.user_id===e.paid_by)?.display_name||'Traveller'} · Split {e.split_between.length} ways{e.spent_on?' · '+e.spent_on:''}</p></div>{canEdit&&<button type="button" onClick={()=>void removeExpense(e)} aria-label="Delete expense"><Trash2 size={15}/></button>}</article>):<p className="shared-muted">No expenses recorded yet.</p>}</div>
    </div>}
    {tab==='bookings'&&<div className="shared-tool-content"><div className="shared-tool-heading"><div><span className="eyebrow">TRIP RECORDS</span><h3>Shared bookings</h3><p>Keep confirmations and reference details together. Adding a record does not book or pay a supplier.</p></div><strong>{bookings.length} records</strong></div>
      {canEdit&&<form className="shared-tool-form" onSubmit={addBooking}><h4><Plus size={15}/> Add booking record</h4><div className="shared-tool-fields"><label>Type<select value={bookingDraft.type} onChange={e=>setBookingDraft({...bookingDraft,type:e.target.value})}>{bookingTypes.map(t=><option key={t}>{t}</option>)}</select></label><label>Provider<input maxLength={100} value={bookingDraft.provider} onChange={e=>setBookingDraft({...bookingDraft,provider:e.target.value})} placeholder="Airline or hotel"/></label><label>Reference<input maxLength={100} value={bookingDraft.reference} onChange={e=>setBookingDraft({...bookingDraft,reference:e.target.value})} placeholder="Confirmation code"/></label><label>Status<select value={bookingDraft.status} onChange={e=>setBookingDraft({...bookingDraft,status:e.target.value})}><option>Booked</option><option>To book</option><option>Cancelled</option></select></label><label>Date<input type="date" value={bookingDraft.booking_date} onChange={e=>setBookingDraft({...bookingDraft,booking_date:e.target.value})}/></label><label>Confirmation link<input type="url" value={bookingDraft.link} onChange={e=>setBookingDraft({...bookingDraft,link:e.target.value})} placeholder="https://…"/></label></div><label className="shared-full-label">Notes<textarea rows={2} maxLength={1000} value={bookingDraft.notes} onChange={e=>setBookingDraft({...bookingDraft,notes:e.target.value})}/></label><button className="shared-primary" disabled={busy}><Plus size={14}/> Save booking</button></form>}
      <div className="shared-record-list">{bookings.length?bookings.map(b=><article className="shared-record" key={b.id}><div><strong>{b.type} · {b.provider||'Provider not set'}</strong><p>{b.reference||'No reference'}{b.booking_date?' · '+b.booking_date:''}</p>{b.notes&&<small>{b.notes}</small>}{b.link&&<a href={b.link} target="_blank" rel="noreferrer">Open confirmation</a>}</div><div className="shared-record-actions"><span className={'shared-booking-status '+b.status.toLowerCase().replace(' ','-')}>{b.status}</span>{canEdit&&<select aria-label="Booking status" value={b.status} onChange={e=>void changeBooking(b,e.target.value)}><option>To book</option><option>Booked</option><option>Cancelled</option></select>}{canEdit&&<button type="button" onClick={()=>void removeBooking(b)} aria-label="Delete booking"><Trash2 size={15}/></button>}</div></article>):<p className="shared-muted">No booking records yet.</p>}</div>
    </div>}
    {tab==='documents'&&<div className="shared-tool-content"><div className="shared-tool-heading"><div><span className="eyebrow">TRIP FILES</span><h3>Shared documents</h3><p>Private files available only to trip members. PDF, JPEG, PNG and WebP, up to 10 MB each.</p></div><strong>{documents.length} files</strong></div>
      {canEdit&&<form className="shared-tool-form shared-upload-form" onSubmit={uploadDocument}><label><Upload size={18}/> Choose a document<input name="document" type="file" required accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"/></label><button className="shared-primary" disabled={busy}><Upload size={14}/> Upload securely</button></form>}
      <div className="shared-record-list">{documents.length?documents.map(d=><article className="shared-record" key={d.id}><div className="shared-document-name"><FileText size={19}/><div><strong>{d.name}</strong><p>{(d.size_bytes/1024/1024).toFixed(2)} MB · Added {new Date(d.created_at).toLocaleDateString()}</p></div></div><div className="shared-record-actions"><button type="button" onClick={()=>void openDocument(d)} aria-label={'Open '+d.name}><Download size={15}/></button>{canEdit&&(d.uploaded_by===userId||members.some(m=>m.user_id===userId&&m.role==='owner'))&&<button type="button" onClick={()=>void removeDocument(d)} aria-label={'Delete '+d.name}><Trash2 size={15}/></button>}</div></article>):<p className="shared-muted">No documents uploaded yet.</p>}</div>
    </div>}
  </section>;
}
