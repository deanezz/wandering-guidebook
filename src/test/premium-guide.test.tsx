import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PremiumGuide } from '@/components/premium-guide';

const call = vi.hoisted(() => vi.fn());
vi.mock('@tanstack/react-start', () => ({ useServerFn: () => call }));
vi.mock('@/lib/membership.functions', () => ({ readPremiumGuide: vi.fn() }));

afterEach(() => { cleanup(); call.mockReset(); });
const renderGuide = () => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><PremiumGuide slug="lisbon" sections={['stay', 'gems']} /></QueryClientProvider>);

describe('published guide previews', () => {
  it('shows public section titles and generic teasers without private guide text', async () => {
    call.mockResolvedValue({ access: true, sections: [{ key: 'stay', title: 'Where to stay', teaser: 'Handpicked places to stay with the best value for money.' }] });
    renderGuide();
    expect(await screen.findByText('Where to stay')).toBeInTheDocument();
    expect(screen.getByText('Handpicked places to stay with the best value for money.')).toBeInTheDocument();
    expect(screen.getByText('Free guide')).toBeInTheDocument();
    expect(screen.queryByText('Stay near the river.')).toBeNull();
  });
  it('renders nothing when a published guide has no preview sections', async () => {
    call.mockResolvedValue({ access: true, sections: [] });
    renderGuide();
    await waitFor(() => expect(call).toHaveBeenCalled());
    expect(screen.queryByText('Member sign-in')).toBeNull();
    expect(screen.queryByText('What the full guide covers')).toBeNull();
  });
});
