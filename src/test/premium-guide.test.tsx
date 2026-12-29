import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PremiumGuide } from '@/components/premium-guide';

const call = vi.hoisted(() => vi.fn());
vi.mock('@tanstack/react-start', () => ({ useServerFn: () => call }));
vi.mock('@/lib/membership.functions', () => ({ readPremiumGuide: vi.fn() }));

afterEach(() => { cleanup(); call.mockReset(); });
const renderGuide = () => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><PremiumGuide slug="lisbon" sections={['stay', 'gems']} /></QueryClientProvider>);

describe('published guide details', () => {
  it('shows the published guide details freely with their source labels', async () => {
    call.mockResolvedValue({ access: true, sections: [{ key: 'stay', title: 'Where to stay', text: 'Stay near the river.', source: 'researched' }] });
    renderGuide();
    expect(await screen.findByText('Stay near the river.')).toBeInTheDocument();
    expect(screen.getByText('General research')).toBeInTheDocument();
    expect(screen.getByText('Free guide')).toBeInTheDocument();
  });
  it('renders nothing when a published guide has no extra sections', async () => {
    call.mockResolvedValue({ access: true, sections: [] });
    renderGuide();
    await waitFor(() => expect(call).toHaveBeenCalled());
    expect(screen.queryByText('Member sign-in')).toBeNull();
    expect(screen.queryByText('What the full guide covers')).toBeNull();
  });
});
