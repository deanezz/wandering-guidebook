import { createFileRoute } from '@tanstack/react-router';
import { LiveActivitiesSearch } from '@/components/live-activities-search';
import { PicksPage } from '@/components/picks-page';
import { freePicksOptions, pickCountsOptions } from '@/lib/post-queries';
import { pickSearchSchema } from '@/lib/picks';
import { pageMeta } from '@/lib/page-meta';
import { LoadError, MissingStory } from '@/components/route-feedback';
export const Route = createFileRoute('/activities')({ validateSearch: pickSearchSchema, loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(pickCountsOptions()), context.queryClient.ensureQueryData(freePicksOptions('activity'))]), head: () => pageMeta('Activities, tickets & city passes', 'Attractions, skip-the-line tickets, city passes and experiences, with a city pass savings check.'), component: Page, errorComponent: LoadError, notFoundComponent: MissingStory });
function Page() { const search = Route.useSearch(); const navigate = Route.useNavigate(); return <><LiveActivitiesSearch/><PicksPage kind="activity" search={search} onSearch={(next) => navigate({ search: next, replace: true })}/></>; }
