import { createFileRoute } from '@tanstack/react-router';
import { PicksPage } from '@/components/picks-page';
import { freePicksOptions, pickCountsOptions } from '@/lib/post-queries';
import { pickSearchSchema } from '@/lib/picks';
import { pageMeta } from '@/lib/page-meta';
import { LoadError, MissingStory } from '@/components/route-feedback';
export const Route = createFileRoute('/restaurants')({ validateSearch: pickSearchSchema, loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(pickCountsOptions()), context.queryClient.ensureQueryData(freePicksOptions('restaurant'))]), head: () => pageMeta('Restaurants and food', 'Local restaurants, cheap eats, street food and special-occasion tables for every destination, with honest notes.'), component: Page, errorComponent: LoadError, notFoundComponent: MissingStory });
function Page() { const search = Route.useSearch(); const navigate = Route.useNavigate(); return <PicksPage kind="restaurant" search={search} onSearch={(next) => navigate({ search: next, replace: true })}/>; }
