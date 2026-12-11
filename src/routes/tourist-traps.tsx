import { createFileRoute } from '@tanstack/react-router';
import { PicksPage } from '@/components/picks-page';
import { freePicksOptions, pickCountsOptions } from '@/lib/post-queries';
import { pickSearchSchema } from '@/lib/picks';
import { pageMeta } from '@/lib/page-meta';
import { LoadError, MissingStory } from '@/components/route-feedback';
export const Route = createFileRoute('/tourist-traps')({ validateSearch: pickSearchSchema, loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(pickCountsOptions()), context.queryClient.ensureQueryData(freePicksOptions('trap'))]), head: () => pageMeta('Tourist traps & travel mistakes', 'Honest advice on tourist traps, scams and booking mistakes, with the smarter alternative.'), component: Page, errorComponent: LoadError, notFoundComponent: MissingStory });
function Page() { const search = Route.useSearch(); const navigate = Route.useNavigate(); return <PicksPage kind="trap" search={search} onSearch={(next) => navigate({ search: next, replace: true })}/>; }
