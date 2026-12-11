import { Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { ArrowUpRight, Lock, Ticket } from 'lucide-react';
import { useSession } from '@/hooks/use-session';
import { readBookingDetails } from '@/lib/membership.functions';

export function BookingDetails({ slug }: { slug: string }) {
  const { user, ready } = useSession();
  const read = useServerFn(readBookingDetails);
  const query = useQuery({ queryKey: ['booking-details', slug, user?.id ?? ''], queryFn: () => read({ data: { slug } }), enabled: ready && !!user, staleTime: 60000 });
  if (query.data?.access) return <aside className="member-panel" aria-label="Booking details for members"><div className="eyebrow"><Ticket size={14}/>Booking details · Members</div><h2>Where to book for the best prices</h2><p className="preserve-lines member-details">{query.data.details}</p></aside>;
  const checking = !ready || (!!user && query.isPending);
  return <aside className="member-panel locked" aria-label="Booking details for members"><div className="eyebrow"><Lock size={14}/>Booking details · Members only</div><h2>Where to book this trip for the best prices</h2><p>Members see exactly where to book the flights, activities and more from this story.</p>{checking ? <p role="status">Checking your membership…</p> : <Link to="/membership" className="editor-button">Become a member — from €9.99 a month <ArrowUpRight size={15}/></Link>}</aside>;
}
