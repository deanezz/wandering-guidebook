import { createFileRoute } from '@tanstack/react-router';
import { PicksPage } from '@/components/picks-page';
import { freePicksOptions, pickCountsOptions } from '@/lib/post-queries';
import { pickSearchSchema } from '@/lib/picks';
import { pageMeta } from '@/lib/page-meta';
import { LoadError, MissingStory } from '@/components/route-feedback';
export const Route = createFileRoute('/transport')({ validateSearch: pickSearchSchema, loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(pickCountsOptions()), context.queryClient.ensureQueryData(freePicksOptions('transport'))]), head: () => pageMeta('Getting around', 'Airport transfers, public transport, taxis, rentals and ferries for every destination, with the cheapest practical ways to travel.'), component: Page, errorComponent: LoadError, notFoundComponent: MissingStory });
function Page() { const search = Route.useSearch(); const navigate = Route.useNavigate(); return <PicksPage kind="transport" search={search} onSearch={(next) => navigate({ search: next, replace: true })}/>; }
