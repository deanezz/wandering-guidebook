import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles } from "lucide-react";
import { summarizeTrip } from "@/lib/trip-summary.functions";
import type { TripSummaryInput, TripSummaryResult } from "@/lib/trip-summary";

export function TripSummary({ tripId, revision }: { tripId: string; revision: string }) {
  const summarize = useServerFn(summarizeTrip);
  const [result, setResult] = useState<TripSummaryResult | null>(null);
  const [since, setSince] = useState<string | null>(null);
  const [summarizedRevision, setSummarizedRevision] = useState("");
  const inFlight = useRef(false);
  const mutation = useMutation({
    mutationFn: (input: { data: TripSummaryInput }) => summarize(input),
    retry: false,
  });
  async function run() {
    if (inFlight.current) return;
    inFlight.current = true;
    const requestedRevision = revision;
    try {
      const next = await mutation.mutateAsync({ data: { tripId, since } });
      setResult(next);
      if (next.status !== "error") {
        setSince(next.through);
        setSummarizedRevision(requestedRevision);
      }
    } catch {
      setResult({
        status: "error",
        message:
          "The summary could not be loaded. Check your connection and sign-in, then try again.",
      });
    } finally {
      inFlight.current = false;
    }
  }
  return (
    <section
      className="shared-section"
      aria-label="Trip update summary"
      aria-busy={mutation.isPending}
    >
      <div className="shared-section-heading">
        <div>
          <span className="eyebrow">CATCH UP TOGETHER</span>
          <h3>Trip update summary</h3>
        </div>
        <Sparkles size={18} aria-hidden="true" />
      </div>
      <p className="shared-muted">
        Summarize new or updated itinerary items and shared notes. Only trip participants can use
        this. Clicking sends that planning text to AI Gateway; bookings, expenses, invitations and
        documents are excluded.
      </p>
      <button
        type="button"
        className="shared-secondary"
        disabled={mutation.isPending}
        onClick={() => void run()}
      >
        <Sparkles size={15} aria-hidden="true" />
        {mutation.isPending
          ? "Summarizing updates…"
          : since
            ? "Summarize new updates"
            : "Summarize trip updates"}
      </button>
      {mutation.isPending && (
        <p className="shared-muted" role="status">
          Reading the shared plan and preparing your summary. Your trip is not being changed.
        </p>
      )}
      {result?.status === "error" && (
        <p className="shared-alert" role="alert">
          {result.message}
        </p>
      )}
      {result?.status === "empty" && (
        <p className="shared-muted" role="status">
          No new itinerary items or shared notes to summarize.
        </p>
      )}
      {result?.status === "success" && (
        <div aria-live="polite">
          <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{result.text}</p>
          <p className="shared-muted">
            AI-generated · {result.itemCount} itinerary items · Checked{" "}
            {new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(
              new Date(result.through),
            )}
            . Verify against the shared plan.
          </p>
          {result.limited && (
            <p className="shared-muted">
              This summary covers only the latest 50 updated items. Older items are not included.
            </p>
          )}
        </div>
      )}
      {result && result.status !== "error" && summarizedRevision !== revision && (
        <p className="shared-muted" role="status">
          The shared plan has changed since this summary. Summarize new updates to catch up.
        </p>
      )}
      <p className="shared-muted">
        Generated on request, not automatically. This catch-up summary stays in this view; reopening
        the trip starts a fresh summary.
      </p>
    </section>
  );
}
