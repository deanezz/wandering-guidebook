import { Link } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Heart } from 'lucide-react';
import { useSession } from '@/hooks/use-session';
import { listSaved, toggleSaved, type SavedType } from '@/lib/saved.functions';

// Saves a destination or recommendation to the signed-in person's account; visitors are sent to sign in first.
export function SaveButton({ type, id, name }: { type: SavedType; id: string; name: string }) {
  const { user, ready } = useSession();
  const queryClient = useQueryClient();
  const list = useServerFn(listSaved);
  const toggle = useServerFn(toggleSaved);
  const saved = useQuery({ queryKey: ['saved', user?.id ?? ''], queryFn: () => list(), enabled: ready && !!user, staleTime: 60000 });
  const change = useMutation({ mutationFn: toggle, onSuccess: () => Promise.all([queryClient.invalidateQueries({ queryKey: ['saved'] }), queryClient.invalidateQueries({ queryKey: ['saved-details'] })]) });
  if (ready && !user) return <Link to="/auth" search={{ next: 'saved' }} className="save-button" aria-label={`Sign in to save ${name}`}><Heart size={16}/>Save</Link>;
  const isSaved = !!saved.data?.some((s) => s.item_type === type && s.item_id === id);
  return <button type="button" className={`save-button ${isSaved ? 'saved' : ''}`} aria-pressed={isSaved} aria-label={isSaved ? `Remove ${name} from saved` : `Save ${name}`} disabled={!ready || saved.isPending || change.isPending} onClick={() => change.mutate({ data: { item_type: type, item_id: id, saved: !isSaved } })}>
    <Heart size={16} fill={isSaved ? 'currentColor' : 'none'}/>{isSaved ? 'Saved' : 'Save'}{change.isError && <span role="alert" className="sr-only">This could not be saved. Please try again.</span>}
  </button>;
}
