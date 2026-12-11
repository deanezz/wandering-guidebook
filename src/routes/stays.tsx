import { createFileRoute } from '@tanstack/react-router';
import { PicksPage } from '@/components/picks-page';
import { freePicksOptions, pickCountsOptions } from '@/lib/post-queries';
import { pickSearchSchema } from '@/lib/picks';
import { pageMeta } from '@/lib/page-meta';
import { LoadError, MissingStory } from '@/components/route-feedback';
export const Route = createFileRoute('/stays')({ validateSearch: pickSearchSchema, loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(pickCountsOptions()), context.queryClient.ensureQueryData(freePicksOptions('stay'))]), head: () => pageMeta('Where to stay', 'Carefully selected accommodation for every destination, compared on value for money.'), component: Page, errorComponent: LoadError, notFoundComponent: MissingStory });
function Page() { const search = Route.useSearch(); const navigate = Route.useNavigate(); return <PicksPage kind="stay" search={search} onSearch={(next) => navigate({ search: next, replace: true })}/>; }
