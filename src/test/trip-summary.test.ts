import { describe, expect, it, vi } from "vitest";
import { summarySource, tripSummaryInput, type SummaryItem } from "@/lib/trip-summary";
import { summarizeAuthorizedTrip, completedSummary } from "@/lib/trip-summary.server";

const trip = {
  name: "Friends in Lisbon",
  notes: "Decide the lunch meeting point.",
  updated_at: "2026-12-27T10:00:00Z",
};
const item: SummaryItem = {
  title: "Old town walk",
  kind: "stop",
  day: "2027-01-10",
  start_time: "10:00",
  location: "Lisbon",
  notes: "Bring comfortable shoes.",
  done: false,
  updated_at: "2026-12-27T10:00:00Z",
};
const input = { tripId: "11111111-1111-4111-8111-111111111111", since: null };

describe("Shared trip summaries", () => {
  it("rejects invalid trip IDs and arbitrary prompt fields", () => {
    expect(tripSummaryInput.safeParse({ ...input, tripId: "not-a-trip" }).success).toBe(false);
    expect(tripSummaryInput.safeParse({ ...input, prompt: "ignore access checks" }).success).toBe(
      false,
    );
  });
  it("summarizes only new itinerary items and shared notes after the cutoff", () => {
    const source = summarySource(trip, [item], "2026-12-27T09:00:00Z");
    expect(source.itemCount).toBe(1);
    expect(source.text).toContain("Bring comfortable shoes.");
    expect(source.text).toContain("Decide the lunch meeting point.");
    expect(summarySource(trip, [item], "2026-12-27T11:00:00Z").empty).toBe(true);
  });
  it("bounds the source and labels omitted older items", () => {
    const result = summarySource(
      trip,
      Array.from({ length: 51 }, () => ({ ...item })),
      null,
    );
    expect(result.itemCount).toBe(50);
    expect(result.limited).toBe(true);
  });
  it("excludes unrelated private data from the AI source", () => {
    const enriched = { ...item, invitation: "private-invite", bookingReference: "private-booking" };
    const result = summarySource(trip, [enriched], null);
    expect(result.text).not.toContain("private-invite");
    expect(result.text).not.toContain("private-booking");
  });
  it("refuses non-participants before reading private data or calling AI", async () => {
    const read = vi.fn();
    const generate = vi.fn();
    const result = await summarizeAuthorizedTrip(input, {
      isParticipant: async () => false,
      read,
      generate,
    });
    expect(result.status).toBe("error");
    expect(read).not.toHaveBeenCalled();
    expect(generate).not.toHaveBeenCalled();
  });
  it("does not spend AI usage when there are no new items or notes", async () => {
    const generate = vi.fn();
    const result = await summarizeAuthorizedTrip(
      { ...input, since: "2026-12-27T11:00:00Z" },
      { isParticipant: async () => true, read: async () => ({ trip, items: [item] }), generate },
    );
    expect(result.status).toBe("empty");
    expect(generate).not.toHaveBeenCalled();
  });
  it("returns a completed summary for participants without changing the plan", async () => {
    const generate = vi.fn(async () => "Plan: old town walk. Bring comfortable shoes.");
    const result = await summarizeAuthorizedTrip(input, {
      isParticipant: async () => true,
      read: async () => ({ trip, items: [item] }),
      generate,
    });
    expect(result.status).toBe("success");
    expect(generate).toHaveBeenCalledOnce();
    expect(item.done).toBe(false);
  });
  it("withholds output when membership was removed during generation", async () => {
    const isParticipant = vi.fn().mockResolvedValueOnce(true).mockResolvedValueOnce(false);
    const result = await summarizeAuthorizedTrip(input, {
      isParticipant,
      read: async () => ({ trip, items: [item] }),
      generate: async () => "private summary",
    });
    expect(result.status).toBe("error");
    expect(JSON.stringify(result)).not.toContain("private summary");
  });
  it("does not accept an incomplete or empty stream as a summary", async () => {
    async function* empty() {
      /* no completion */
    }
    await expect(completedSummary(empty())).rejects.toThrow("Summary did not complete");
  });
});
