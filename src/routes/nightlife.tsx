import { createFileRoute } from '@tanstack/react-router';
import { PicksPage } from '@/components/picks-page';
import { freePicksOptions, pickCountsOptions } from '@/lib/post-queries';
import { pickSearchSchema } from '@/lib/picks';
import { pageMeta } from '@/lib/page-meta';
import { LoadError, MissingStory } from '@/components/route-feedback';
export const Route = createFileRoute('/nightlife')({ validateSearch: pickSearchSchema, loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(pickCountsOptions()), context.queryClient.ensureQueryData(freePicksOptions('nightlife'))]), head: () => pageMeta('Nightlife & social experiences', 'Clubs, beach clubs, rooftop bars, parties, festivals and the best places to meet people.'), component: Page, errorComponent: LoadError, notFoundComponent: MissingStory });
function Page() { const search = Route.useSearch(); const navigate = Route.useNavigate(); return <PicksPage kind="nightlife" search={search} onSearch={(next) => navigate({ search: next, replace: true })}/>; }
