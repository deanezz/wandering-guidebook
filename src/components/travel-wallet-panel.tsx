import { useState, type FormEvent } from 'react';
import { Download, FileText, LockKeyhole, Plus, ShieldCheck, Trash2, UnlockKeyhole } from 'lucide-react';
import { addWalletDocument, deleteWallet, downloadWalletDocument, saveWallet, unlockWallet, walletExists, walletBookingSchema, type WalletBookingInput, type WalletData } from '@/lib/travel-wallet';

const TYPES = ['Flight', 'Hotel', 'Activity', 'Restaurant', 'Train', 'Transfer', 'Other'] as const;

export function TravelWalletPanel({ userId }: { userId: string }) {
  const [passphrase, setPassphrase] = useState('');
  const [data, setData] = useState<WalletData | null>(null);
  const [known, setKnown] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showBooking, setShowBooking] = useState(false);
  const [booking, setBooking] = useState<WalletBookingInput>({ type: 'Flight', title: '', provider: '', reference: '', startDate: '', endDate: '', location: '', notes: '' });

  const unlock = async (event: FormEvent) => {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      const exists = await walletExists(userId);
      const opened = await unlockWallet(userId, passphrase);
      setKnown(exists); setData(opened); setMessage(exists ? 'Your encrypted wallet is unlocked on this device.' : 'Your encrypted wallet has been created on this device.');
    } catch (e) { setError(e instanceof Error ? e.message : 'The wallet could not be unlocked.'); }
    finally { setBusy(false); }
  };
  const persist = async (next: WalletData) => {
    if (!passphrase) return;
    setBusy(true); setError(''); setMessage('');
    try { await saveWallet(userId, passphrase, next); setData(next); setMessage('Saved securely on this device.'); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not save your wallet.'); }
    finally { setBusy(false); }
  };
  const addBooking = async (event: FormEvent) => {
    event.preventDefault(); if (!data) return;
    const parsed = walletBookingSchema.safeParse(booking);
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? 'Check the booking details.'); return; }
    const next = { ...data, bookings: [{ ...parsed.data, id: crypto.randomUUID(), createdAt: new Date().toISOString() }, ...data.bookings] };
    await persist(next); setBooking({ type: 'Flight', title: '', provider: '', reference: '', startDate: '', endDate: '', location: '', notes: '' }); setShowBooking(false);
  };
  const addDocument = async (file?: File) => {
    if (!data || !file) return;
    setBusy(true); setError(''); setMessage('');
    try { const next = await addWalletDocument(file, data); await saveWallet(userId, passphrase, next); setData(next); setMessage('Document encrypted and saved on this device.'); }
    catch (e) { setError(e instanceof Error ? e.message : 'Document could not be added.'); }
    finally { setBusy(false); }
  };
  const removeBooking = async (id: string) => { if (!data) return; await persist({ ...data, bookings: data.bookings.filter((item) => item.id !== id) }); };
  const removeDocument = async (id: string) => { if (!data) return; await persist({ ...data, documents: data.documents.filter((item) => item.id !== id) }); };
  const lock = () => { setData(null); setPassphrase(''); setMessage('Wallet locked.'); setError(''); };
  const erase = async () => {
    if (!window.confirm('Permanently erase this encrypted wallet and all its documents from this device? This cannot be undone.')) return;
    setBusy(true);
    try { await deleteWallet(userId); setData(null); setPassphrase(''); setKnown(false); setMessage('Wallet erased from this device.'); }
    catch { setError('Wallet could not be erased.'); }
    finally { setBusy(false); }
  };

  return <section className="account-panel travel-wallet" aria-labelledby="wallet-title">
    <div className="wallet-heading"><div><div className="eyebrow"><LockKeyhole size={14}/> Private travel vault</div><h2 id="wallet-title">Your travel wallet</h2></div>{data && <button type="button" className="editor-button secondary" onClick={lock}>Lock wallet</button>}</div>
    <p>Keep booking references and travel documents together. Your wallet is encrypted in this browser using a passphrase only you know. It is not synced to Elsewhere or backed up to another device.</p>
    {!data ? <form className="wallet-unlock-form" onSubmit={unlock}>
      <label className="editor-label">{known === false ? 'Create a private passphrase' : 'Wallet passphrase'}<input type="password" autoComplete="new-password" minLength={10} maxLength={200} value={passphrase} onChange={(e) => setPassphrase(e.target.value)} placeholder="At least 10 characters" required/></label>
      <button className="editor-button" disabled={busy || passphrase.length < 10}><UnlockKeyhole size={15}/>{busy ? 'Unlocking…' : known === false ? 'Create encrypted wallet' : 'Unlock wallet'}</button>
      <span className="quiet">First time here? Enter a new passphrase to create your wallet. If you forget it, the encrypted contents cannot be recovered.</span>
    </form> : <>
      <div className="wallet-security-note"><ShieldCheck size={18}/><span><strong>Encrypted on this device</strong><small>AES-256-GCM encryption · passphrase never leaves your browser</small></span></div>
      <div className="wallet-summary"><div><strong>{data.bookings.length}</strong><span>Bookings</span></div><div><strong>{data.documents.length}</strong><span>Documents</span></div></div>
      <div className="wallet-actions"><button type="button" className="editor-button" onClick={() => setShowBooking(!showBooking)}><Plus size={15}/> Add booking</button><label className="editor-button secondary wallet-upload"> <FileText size={15}/> Add document<input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp" disabled={busy || data.documents.length >= 12} onChange={(e) => { void addDocument(e.target.files?.[0]); e.currentTarget.value = ''; }}/></label></div>
      {showBooking && <form className="wallet-booking-form" onSubmit={addBooking}>
        <label className="editor-label">Type<select value={booking.type} onChange={(e) => setBooking({ ...booking, type: e.target.value as WalletBookingInput['type'] })}>{TYPES.map((type) => <option key={type}>{type}</option>)}</select></label>
        <label className="editor-label">Booking / journey name<input value={booking.title} maxLength={100} required onChange={(e) => setBooking({ ...booking, title: e.target.value })} placeholder="e.g. Flight to Lisbon"/></label>
        <label className="editor-label">Provider<input value={booking.provider} maxLength={100} onChange={(e) => setBooking({ ...booking, provider: e.target.value })} placeholder="Airline, hotel or provider"/></label>
        <label className="editor-label">Confirmation reference<input value={booking.reference} maxLength={100} onChange={(e) => setBooking({ ...booking, reference: e.target.value })} placeholder="Booking reference"/></label>
        <label className="editor-label">Start date<input type="date" value={booking.startDate} onChange={(e) => setBooking({ ...booking, startDate: e.target.value })}/></label>
        <label className="editor-label">End date<input type="date" min={booking.startDate || undefined} value={booking.endDate} onChange={(e) => setBooking({ ...booking, endDate: e.target.value })}/></label>
        <label className="editor-label">Location<input value={booking.location} maxLength={160} onChange={(e) => setBooking({ ...booking, location: e.target.value })} placeholder="City or venue"/></label>
        <label className="editor-label">Notes<textarea rows={2} maxLength={1000} value={booking.notes} onChange={(e) => setBooking({ ...booking, notes: e.target.value })} placeholder="Check-in details, seat, room, reminders…"/></label>
        <div className="wallet-actions"><button className="editor-button" disabled={busy}>{busy ? 'Saving…' : 'Save booking'}</button><button type="button" className="editor-button secondary" onClick={() => setShowBooking(false)}>Cancel</button></div>
      </form>}
      <div className="wallet-content">
        <div><h3>Bookings & reservations</h3>{data.bookings.length ? <ul className="wallet-list">{data.bookings.map((item) => <li key={item.id}><div><strong>{item.title}</strong><small>{item.type}{item.provider ? ' · '+item.provider : ''}{item.reference ? ' · Ref '+item.reference : ''}</small><small>{[item.startDate, item.endDate].filter(Boolean).join(' – ')}{item.location ? ' · '+item.location : ''}</small>{item.notes && <p>{item.notes}</p>}</div><button type="button" className="wallet-icon-button" disabled={busy} aria-label={'Delete '+item.title} onClick={() => void removeBooking(item.id)}><Trash2 size={16}/></button></li>)}</ul> : <p className="quiet">Your saved reservations will appear here. Add details manually or attach the confirmation document.</p>}</div>
        <div><h3>Travel documents</h3>{data.documents.length ? <ul className="wallet-list">{data.documents.map((doc) => <li key={doc.id}><div><strong>{doc.name}</strong><small>{(doc.size / 1024).toFixed(0)} KB · Added {new Date(doc.createdAt).toLocaleDateString()}</small></div><div className="wallet-doc-actions"><button type="button" className="wallet-icon-button" aria-label={'Download '+doc.name} onClick={() => downloadWalletDocument(doc)}><Download size={17}/></button><button type="button" className="wallet-icon-button" disabled={busy} aria-label={'Delete '+doc.name} onClick={() => void removeDocument(doc.id)}><Trash2 size={16}/></button></div></li>)}</ul> : <p className="quiet">Boarding passes, hotel confirmations, tickets and PDFs can be added here. PDF, JPG, PNG and WebP up to 4 MB each; 12 documents maximum.</p>}</div>
      </div>
      <button type="button" className="wallet-erase" disabled={busy} onClick={erase}><Trash2 size={14}/> Erase this device's wallet</button>
    </>}
    {message && <p role="status" className="quiet">{message}</p>}
    {error && <p role="alert" className="editor-error">{error}</p>}
  </section>;
}
