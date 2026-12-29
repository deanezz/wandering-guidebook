import { z } from "zod";

export const tripSummaryInput = z
  .object({
    tripId: z.string().uuid(),
    since: z.string().datetime({ offset: true }).nullable(),
  })
  .strict();
export type TripSummaryInput = z.infer<typeof tripSummaryInput>;
export type SummaryTrip = { name: string; notes: string; updated_at: string };
export type SummaryItem = {
  title: string;
  kind: string;
  day: string | null;
  start_time: string | null;
  location: string;
  notes: string;
  done: boolean;
  updated_at: string;
};
export type TripSummaryResult =
  | { status: "success"; text: string; through: string; itemCount: number; limited: boolean }
  | { status: "empty"; through: string }
  | { status: "error"; message: string };

// Send only shared planning text, never members, invitations, bookings, documents or expenses.
export function summarySource(trip: SummaryTrip, items: SummaryItem[], since: string | null) {
  const cutoff = since ? Date.parse(since) : 0;
  const changed = items.filter((item) => Date.parse(item.updated_at) > cutoff);
  const limited = changed.length > 50;
  const selected = changed.slice(0, 50);
  const notes = Date.parse(trip.updated_at) > cutoff ? trip.notes.trim().slice(0, 4000) : "";
  return {
    empty: selected.length === 0 && !notes,
    limited,
    itemCount: selected.length,
    text: JSON.stringify({
      trip: trip.name.slice(0, 100),
      sharedNotes: notes,
      items: selected.map((item) => ({
        title: item.title.slice(0, 160),
        kind: item.kind.slice(0, 30),
        day: item.day,
        time: item.start_time,
        location: item.location.slice(0, 200),
        notes: item.notes.slice(0, 2000),
        done: item.done,
      })),
    }),
  };
}
