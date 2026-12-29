import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FlightTrackerPanel } from '@/components/flight-tracker-panel';

const call = vi.hoisted(() => vi.fn());
const session = vi.hoisted(() => ({ user: null as { id: string } | null, ready: true }));
vi.mock('@tanstack/react-start', () => ({ useServerFn: () => call }));
vi.mock('@/lib/flight-tracking.functions', () => ({ trackFlight: vi.fn() }));
vi.mock('@/hooks/use-session', () => ({ useSession: () => session }));
vi.mock('@tanstack/react-router', () => ({ Link: ({ children, search }: { children: ReactNode; search?: { next?: string } }) => <a href={`/auth?next=${search?.next ?? ''}`}>{children}</a> }));
afterEach(() => { cleanup(); call.mockReset(); session.user = null; });
const renderPanel = () => render(<QueryClientProvider client={new QueryClient()}><FlightTrackerPanel /></QueryClientProvider>);

describe('Flight tracking needs an account', () => {
  it('offers sign-in instead of a lookup to signed-out visitors', () => {
    const { container } = renderPanel();
    expect(screen.queryByRole('button', { name: 'Track flight' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Sign in to continue' })).toHaveAttribute('href', '/auth?next=flights');
    fireEvent.submit(container.querySelector('form')!);
    expect(call).not.toHaveBeenCalled();
  });
  it('lets a signed-in traveller run the lookup', async () => {
    session.user = { id: 'u1' };
    call.mockResolvedValue({ provider: 'FlightAware', checkedAt: '', flights: [], error: '' });
    renderPanel();
    fireEvent.change(screen.getByLabelText('Flight number'), { target: { value: 'LX123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Track flight' }));
    await waitFor(() => expect(call).toHaveBeenCalledOnce());
  });
});
