import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TripSummary } from "@/components/trip-summary";

const call = vi.hoisted(() => vi.fn());
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => call }));
vi.mock("@/lib/trip-summary.functions", () => ({ summarizeTrip: vi.fn() }));
afterEach(() => {
  cleanup();
  call.mockReset();
});
const renderPanel = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <TripSummary tripId="11111111-1111-4111-8111-111111111111" revision="1" />
    </QueryClientProvider>,
  );

describe("Trip summary panel", () => {
  it("runs only on request and shows an explicit empty result", async () => {
    call.mockResolvedValue({ status: "empty", through: "2026-12-27T12:00:00Z" });
    renderPanel();
    expect(call).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Summarize trip updates" }));
    expect(
      await screen.findByText("No new itinerary items or shared notes to summarize."),
    ).toBeInTheDocument();
  });
  it("shows a safe error and allows an explicit new attempt", async () => {
    call.mockRejectedValue(new Error("network failure"));
    renderPanel();
    fireEvent.click(screen.getByRole("button", { name: "Summarize trip updates" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Check your connection and sign-in");
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Summarize trip updates" })).not.toBeDisabled(),
    );
    expect(call).toHaveBeenCalledOnce();
  });
  it("prevents duplicate requests while loading and uses the successful cutoff next time", async () => {
    let finish: ((value: unknown) => void) | undefined;
    call.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    );
    renderPanel();
    fireEvent.click(screen.getByRole("button", { name: "Summarize trip updates" }));
    const busy = await screen.findByRole("button", { name: "Summarizing updates…" });
    expect(busy).toBeDisabled();
    fireEvent.click(busy);
    expect(call).toHaveBeenCalledOnce();
    finish?.({
      status: "success",
      text: "Walk together.",
      through: "2026-12-27T12:00:00Z",
      itemCount: 1,
      limited: false,
    });
    expect(await screen.findByText("Walk together.")).toBeInTheDocument();
    call.mockResolvedValue({ status: "empty", through: "2026-12-27T13:00:00Z" });
    fireEvent.click(screen.getByRole("button", { name: "Summarize new updates" }));
    await waitFor(() =>
      expect(call).toHaveBeenLastCalledWith({
        data: { tripId: "11111111-1111-4111-8111-111111111111", since: "2026-12-27T12:00:00Z" },
      }),
    );
  });
});
