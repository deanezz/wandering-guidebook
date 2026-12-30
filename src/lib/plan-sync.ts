// Pure rules for the personal trip plan: its shape, cleaning untrusted copies and merging two devices' edits.
export type Stop = { id: string; title: string; date: string; time: string; location: string; category: string; notes: string; duration: string };
export type Booking = { id: string; type: string; provider: string; reference: string; date: string; status: string };
export type Task = { id: string; label: string; done: boolean };
export type Expense = { id: string; label: string; category: string; amount: number; paidBy: string };
export type PackingItem = { id: string; label: string; category: string; packed: boolean };
export type Draft = { name: string; destination: string; start: string; end: string; budget: string; currency: string; travellers: string; notes: string; stops: Stop[]; bookings: Booking[]; tasks: Task[]; expenses: Expense[]; packingItems: PackingItem[] };

export const DEFAULT_TASKS = ['Check passport and entry requirements', 'Arrange travel insurance', 'Confirm transport', 'Save accommodation details', 'Plan activities and dining', 'Arrange airport transfer', 'Download offline essentials'];
// Fixed ids, so the starter checklist is the same record on every device.
export const emptyDraft = (): Draft => ({ name: '', destination: '', start: '', end: '', budget: '', currency: 'EUR', travellers: '1', notes: '', stops: [], bookings: [], tasks: DEFAULT_TASKS.map((label, index) => ({ id: `default-${index}`, label, done: false })), expenses: [], packingItems: [] });

const SCALARS = ['name', 'destination', 'start', 'end', 'budget', 'currency', 'travellers', 'notes'] as const;
const LIMITS = { stops: 500, bookings: 200, tasks: 300, expenses: 500, packingItems: 500 } as const;
const text = (value: unknown, max = 2000) => (typeof value === 'string' ? value.slice(0, max) : '');
const record = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);

function list<T extends { id: string }>(value: unknown, max: number, read: (item: Record<string, unknown>, index: number) => T | null, readOther?: (item: unknown, index: number) => T | null): T[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: T[] = [];
  value.forEach((item, index) => {
    if (out.length >= max) return;
    const parsed = record(item) ? read(item, index) : readOther ? readOther(item, index) : null;
    if (!parsed || !parsed.id || seen.has(parsed.id)) return;
    seen.add(parsed.id);
    out.push(parsed);
  });
  return out;
}

/** Turns any stored or downloaded copy into a well-formed plan, dropping entries that are not valid. */
export function normalizeDraft(value: unknown): Draft {
  const source = record(value) ? value : {};
  const empty = emptyDraft();
  return {
    name: text(source['name']), destination: text(source['destination']), start: text(source['start'], 10), end: text(source['end'], 10),
    budget: text(source['budget'], 40), currency: /^[A-Z]{3}$/.test(text(source['currency'])) ? text(source['currency']) : 'EUR',
    travellers: text(source['travellers'], 4) || '1', notes: text(source['notes'], 20000),
    stops: list<Stop>(source['stops'], LIMITS.stops, (s) => ({ id: text(s['id'], 200), title: text(s['title']), date: text(s['date'], 10), time: text(s['time'], 8), location: text(s['location']), category: text(s['category'], 80), notes: text(s['notes']), duration: text(s['duration'], 80) })),
    bookings: list<Booking>(source['bookings'], LIMITS.bookings, (b) => ({ id: text(b['id'], 200), type: text(b['type'], 80), provider: text(b['provider']), reference: text(b['reference']), date: text(b['date'], 10), status: text(b['status'], 80) })),
    tasks: Array.isArray(source['tasks'])
      ? list<Task>(source['tasks'], LIMITS.tasks, (t) => ({ id: text(t['id'], 200), label: text(t['label']), done: t['done'] === true }), (t, index) => (typeof t === 'string' && t ? { id: `legacy-${index}`, label: text(t), done: false } : null))
      : empty.tasks,
    expenses: list<Expense>(source['expenses'], LIMITS.expenses, (e) => {
      const amount = e['amount'];
      if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) return null;
      return { id: text(e['id'], 200), label: text(e['label']), category: text(e['category'], 80), amount, paidBy: text(e['paidBy'], 200) };
    }),
    packingItems: list<PackingItem>(source['packingItems'], LIMITS.packingItems, (p) => ({ id: text(p['id'], 200), label: text(p['label']), category: text(p['category'], 80), packed: p['packed'] === true })),
  };
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
export const sameDraft = (a: Draft, b: Draft) => same(normalizeDraft(a), normalizeDraft(b));

function mergeList<T extends { id: string }>(base: T[], local: T[], remote: T[], preferLocal: boolean, max: number): T[] {
  const b = new Map(base.map((item) => [item.id, item]));
  const l = new Map(local.map((item) => [item.id, item]));
  const r = new Map(remote.map((item) => [item.id, item]));
  const pick = (id: string): T | undefined => {
    const bi = b.get(id); const li = l.get(id); const ri = r.get(id);
    if (li && ri) {
      if (same(li, ri)) return li;
      if (bi && same(li, bi)) return ri;
      if (bi && same(ri, bi)) return li;
      return preferLocal ? li : ri;
    }
    // Present on one side only: new there, or removed on the other side. An edit outlives a removal.
    const only = li ?? ri;
    if (!only) return undefined;
    return !bi || !same(only, bi) ? only : undefined;
  };
  const order = (items: T[], other: Map<string, T>) => items.filter((item) => other.has(item.id)).map((item) => item.id);
  const localMoved = !same(order(local, b), order(base, l));
  const remoteMoved = !same(order(remote, b), order(base, r));
  const [first, second] = localMoved && (!remoteMoved || preferLocal) ? [local, remote] : [remote, local];
  const ids = [...first.map((item) => item.id), ...second.filter((item) => !(first === local ? l : r).has(item.id)).map((item) => item.id)];
  const out: T[] = [];
  for (const id of ids) { const item = pick(id); if (item && out.length < max) out.push(item); }
  return out;
}

/**
 * Three-way merge of this device's plan with the account's copy.
 * `base` is the copy both last agreed on (null on a device that has never synced).
 * Lists keep additions from both sides; a field changed on only one side keeps that change;
 * a field changed on both sides keeps the more recent edit (`preferLocal`).
 */
export function mergeDrafts(base: Draft | null, localInput: Draft, remoteInput: Draft, preferLocal: boolean): Draft {
  const origin = normalizeDraft(base ?? emptyDraft());
  const local = normalizeDraft(localInput);
  const remote = normalizeDraft(remoteInput);
  const merged = { ...remote };
  for (const field of SCALARS) {
    const b = origin[field]; const l = local[field]; const r = remote[field];
    merged[field] = l === r || l === b ? r : r === b ? l : preferLocal ? l : r;
  }
  merged.stops = mergeList(origin.stops, local.stops, remote.stops, preferLocal, LIMITS.stops);
  merged.bookings = mergeList(origin.bookings, local.bookings, remote.bookings, preferLocal, LIMITS.bookings);
  merged.tasks = mergeList(origin.tasks, local.tasks, remote.tasks, preferLocal, LIMITS.tasks);
  merged.expenses = mergeList(origin.expenses, local.expenses, remote.expenses, preferLocal, LIMITS.expenses);
  merged.packingItems = mergeList(origin.packingItems, local.packingItems, remote.packingItems, preferLocal, LIMITS.packingItems);
  if (!base) {
    // First meeting of two copies: the same reminder typed on both devices is one reminder.
    const byLabel = new Map<string, Task>();
    for (const task of merged.tasks) {
      const key = task.label.trim().toLowerCase();
      const existing = byLabel.get(key);
      if (existing) existing.done = existing.done || task.done; else byLabel.set(key, { ...task });
    }
    merged.tasks = [...byLabel.values()];
  }
  return merged;
}
