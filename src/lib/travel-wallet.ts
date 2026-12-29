import { z } from 'zod';

export const walletBookingSchema = z.object({
  type: z.enum(['Flight', 'Hotel', 'Activity', 'Restaurant', 'Train', 'Transfer', 'Other']),
  title: z.string().trim().min(2).max(100),
  provider: z.string().trim().max(100),
  reference: z.string().trim().max(100),
  startDate: z.string().max(10),
  endDate: z.string().max(10),
  location: z.string().trim().max(160),
  notes: z.string().trim().max(1000),
});
export type WalletBookingInput = z.infer<typeof walletBookingSchema>;
export type WalletBooking = WalletBookingInput & { id: string; createdAt: string };
export type WalletDocument = { id: string; name: string; type: string; size: number; createdAt: string; data: string };
export type WalletData = { bookings: WalletBooking[]; documents: WalletDocument[] };
type VaultRecord = { userId: string; salt: string; iv: string; ciphertext: string; updatedAt: string };
const DB_NAME = 'elsewhere-private-wallet';
const STORE = 'vaults';
const MAX_FILE_BYTES = 4 * 1024 * 1024;
const MAX_DOCUMENTS = 12;
const encoder = new TextEncoder();
const decoder = new TextDecoder();
const bytesToBase64 = (bytes: Uint8Array) => { let binary = ''; for (const byte of bytes) binary += String.fromCharCode(byte); return btoa(binary); };
const base64ToBytes = (value: string) => Uint8Array.from(atob(value), (char) => char.charCodeAt(0));

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') { reject(new Error('This browser does not support private wallet storage.')); return; }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'userId' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error('Private wallet storage could not be opened.'));
  });
}
async function readRecord(userId: string): Promise<VaultRecord | null> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const request = db.transaction(STORE, 'readonly').objectStore(STORE).get(userId);
    request.onsuccess = () => { db.close(); resolve((request.result as VaultRecord | undefined) ?? null); };
    request.onerror = () => { db.close(); reject(new Error('Private wallet could not be read.')); };
  });
}
async function writeRecord(record: VaultRecord): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(record);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(new Error('Private wallet could not be saved.')); };
    tx.onabort = () => { db.close(); reject(new Error('Private wallet could not be saved.')); };
  });
}
async function removeRecord(userId: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(userId);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(new Error('Private wallet could not be deleted.')); };
  });
}
async function deriveKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey('raw', encoder.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt as BufferSource, iterations: 310000, hash: 'SHA-256' }, material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
export async function walletExists(userId: string): Promise<boolean> { return (await readRecord(userId)) !== null; }
export async function unlockWallet(userId: string, passphrase: string): Promise<WalletData> {
  if (passphrase.length < 10 || passphrase.length > 200) throw new Error('Use a passphrase between 10 and 200 characters.');
  const record = await readRecord(userId);
  if (!record) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(passphrase, salt);
    const initial: WalletData = { bookings: [], documents: [] };
    const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoder.encode(JSON.stringify(initial)));
    await writeRecord({ userId, salt: bytesToBase64(salt), iv: bytesToBase64(iv), ciphertext: bytesToBase64(new Uint8Array(ciphertext)), updatedAt: new Date().toISOString() });
    return initial;
  }
  try {
    const key = await deriveKey(passphrase, base64ToBytes(record.salt));
    const clear = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: base64ToBytes(record.iv) }, key, base64ToBytes(record.ciphertext));
    const parsed = JSON.parse(decoder.decode(clear)) as WalletData;
    if (!Array.isArray(parsed.bookings) || !Array.isArray(parsed.documents)) throw new Error('invalid');
    return parsed;
  } catch { throw new Error('That passphrase did not unlock this wallet.'); }
}
export async function saveWallet(userId: string, passphrase: string, data: WalletData): Promise<void> {
  const current = await readRecord(userId);
  if (!current) throw new Error('Unlock your wallet before saving.');
  const salt = base64ToBytes(current.salt);
  const key = await deriveKey(passphrase, salt);
  // Verify the supplied passphrase against the existing ciphertext before replacing it.
  // Otherwise a stale or mistyped passphrase could permanently overwrite an unreadable vault.
  try {
    await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: base64ToBytes(current.iv) },
      key,
      base64ToBytes(current.ciphertext),
    );
  } catch {
    throw new Error('The wallet passphrase could not be verified. Your existing wallet was not changed.');
  }
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoder.encode(JSON.stringify(data)));
  await writeRecord({ userId, salt: current.salt, iv: bytesToBase64(iv), ciphertext: bytesToBase64(new Uint8Array(ciphertext)), updatedAt: new Date().toISOString() });
}
export async function addWalletDocument(file: File, current: WalletData): Promise<WalletData> {
  if (file.size <= 0 || file.size > MAX_FILE_BYTES) throw new Error('Choose a file smaller than 4 MB.');
  if (current.documents.length >= MAX_DOCUMENTS) throw new Error('Your wallet can hold up to 12 documents.');
  const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) throw new Error('Upload a PDF, JPG, PNG or WebP file.');
  const bytes = new Uint8Array(await file.arrayBuffer());
  return { ...current, documents: [...current.documents, { id: crypto.randomUUID(), name: file.name.slice(0, 120), type: file.type, size: file.size, createdAt: new Date().toISOString(), data: bytesToBase64(bytes) }] };
}
export function downloadWalletDocument(document: WalletDocument): void {
  const bytes = base64ToBytes(document.data);
  const url = URL.createObjectURL(new Blob([bytes], { type: document.type }));
  const anchor = window.document.createElement('a');
  anchor.href = url; anchor.download = document.name; anchor.click();
  URL.revokeObjectURL(url);
}
export async function deleteWallet(userId: string): Promise<void> { await removeRecord(userId); }
export const WALLET_LIMITS = { fileBytes: MAX_FILE_BYTES, documents: MAX_DOCUMENTS };
