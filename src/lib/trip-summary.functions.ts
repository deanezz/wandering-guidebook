import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { tripSummaryInput, type TripSummaryResult } from "./trip-summary";

export const summarizeTrip = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(tripSummaryInput)
  .handler(async ({ context, data }): Promise<TripSummaryResult> => {
    const { summarizeAuthorizedTrip, generateTripSummary, safeSummaryError } =
      await import("./trip-summary.server");
    const isParticipant = async () => {
      const result = await context.supabase
        .from("trip_members")
        .select("role")
        .eq("trip_id", data.tripId)
        .eq("user_id", context.userId)
        .maybeSingle();
      if (result.error) throw new Error("Could not check trip access");
      return !!result.data && ["owner", "editor", "viewer"].includes(result.data.role);
    };
    try {
      return await summarizeAuthorizedTrip(data, {
        isParticipant,
        read: async (through) => {
          let itemsQuery = context.supabase
            .from("trip_items")
            .select("title,kind,day,start_time,location,notes,done,updated_at")
            .eq("trip_id", data.tripId)
            .lte("updated_at", through)
            .order("updated_at", { ascending: false })
            .order("id", { ascending: false })
            .limit(51);
          if (data.since) itemsQuery = itemsQuery.gt("updated_at", data.since);
          const [trip, items] = await Promise.all([
            context.supabase
              .from("trips")
              .select("name,notes,updated_at")
              .eq("id", data.tripId)
              .single(),
            itemsQuery,
          ]);
          if (trip.error || items.error || !trip.data)
            throw new Error("Could not read trip updates");
          // Do not advance past a trip-note edit made after the snapshot boundary.
          const snapshotTrip = {
            ...trip.data,
            notes: Date.parse(trip.data.updated_at) <= Date.parse(through) ? trip.data.notes : "",
          };
          return { trip: snapshotTrip, items: items.data ?? [] };
        },
        generate: generateTripSummary,
      });
    } catch (error) {
      return { status: "error", message: safeSummaryError(error) };
    }
  });
