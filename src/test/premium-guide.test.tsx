import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PremiumGuide } from '@/components/premium-guide';

const call = vi.hoisted(() => vi.fn());
const session = vi.hoisted(() => ({ user: null as { id: string } | null, ready: true }));
vi.mock('@tanstack/react-start', () => ({ useServerFn: () => call }));
vi.mock('@/lib/membership.functions', () => ({ readPremiumGuide: vi.fn() }));
vi.mock('@/hooks/use-session', () => ({ useSession: () => session }));
vi.mock('@tanstack/react-router', () => ({ Link: ({ children }: { children: ReactNode }) => <a href="/auth">{children}</a> }));
afterEach(() => { cleanup(); call.mockReset(); session.user = null; });
const renderGuide = () => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><PremiumGuide slug="lisbon" sections={['stay', 'gems']} /></QueryClientProvider>);

describe('Premium guide sections', () => {
  it('show signed-out visitors section titles only and never ask the server for the text', () => {
    renderGuide();
    expect(screen.getByText('Where to stay')).toBeInTheDocument();
    expect(screen.getByText('Hidden gems')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Member sign-in' })).toBeInTheDocument();
    expect(call).not.toHaveBeenCalled();
  });
  it('keep the preview for a signed-in visitor the server refuses', async () => {
    session.user = { id: 'u1' };
    call.mockResolvedValue({ access: false });
    renderGuide();
    expect(await screen.findByText('What the full guide covers')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Member sign-in' })).toBeNull();
  });
  it('show the written sections to a member', async () => {
    session.user = { id: 'u1' };
    call.mockResolvedValue({ access: true, sections: [{ key: 'stay', title: 'Where to stay', text: 'Stay near the river.', source: 'researched' }] });
    renderGuide();
    expect(await screen.findByText('Stay near the river.')).toBeInTheDocument();
  });
});
