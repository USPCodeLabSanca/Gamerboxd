import { Link } from "react-router-dom";
import { useQueries } from "@tanstack/react-query";
import { User, ArrowRight, Star, Gamepad2 } from "lucide-react";
import { useMe } from "../../hooks/useAuth";
import { useGetUser, useGetSuggestions } from "../../hooks/useUsers";
import { useGames } from "../../hooks/useGames";
import { useGetCreatedLists } from "../../hooks/useLists";
import { useUserReviews } from "../../hooks/useReviews";
import { getUserReviews } from "../../services/reviewService";
import { toCardGame } from "../../services/gameService";
import { formatNumber } from "../../utils/formatters";
import Card from "../../components/gameCard";
import ListCard from "../../components/ListCard";
import PageContainer from "../../components/ui/PageContainer";
import SectionHeader from "../../components/ui/SectionHeader";
import { Loading, EmptyState, ErrorState } from "../../components/ui/States";

function QueryState({ query, empty, children, emptyTitle, emptyAction }) {
  if (query.isPending) return <Loading />;
  if (query.isError && !query.data) return <ErrorState onRetry={query.refetch} />;
  if (empty) return <EmptyState title={emptyTitle}>{emptyAction}</EmptyState>;
  return children;
}

function ReviewPreview({ review }) {
  return <article className="surface-card flex min-w-0 items-start gap-3 p-3 sm:p-4">
    <Link to={`/games/${review.game.game_id}?review=${encodeURIComponent(review.review_id)}`} className="w-24 sm:w-32 shrink-0 aspect-video rounded-lg overflow-hidden bg-white/5 flex items-center justify-center">
      {review.game.picture ? <img src={review.game.picture} alt={review.game.title} className="w-full h-full object-cover" loading="lazy" /> : <Gamepad2 size={24} className="text-zinc-500" />}
    </Link>
    <div className="min-w-0 flex-1">
      <Link className="font-semibold text-sm hover:text-roxo break-words" to={`/games/${review.game.game_id}?review=${encodeURIComponent(review.review_id)}`}>{review.game.title}</Link>
      <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-zinc-400">
        <Link to={`/profile/${review.reviewer.user_id}`} className="hover:text-roxo">@{review.reviewer.username}</Link>
        <span className="inline-flex items-center gap-1 text-amarelo"><Star size={13} fill="currentColor" />{review.rating_num ?? "—"}</span>
      </div>
      {review.rating_text && <p className="text-sm text-zinc-300 line-clamp-3 mt-2 break-words">{review.rating_text}</p>}
      <Link className="section-link mt-2 inline-flex text-xs" to={`/games/${review.game.game_id}?review=${encodeURIComponent(review.review_id)}`}>Abrir review <ArrowRight size={14}/></Link>
    </div>
  </article>;
}

export default function Feed() {
  const { data: me } = useMe();
  const userId = me?.user_id;
  const { data: profile } = useGetUser(userId);
  const reviewsQuery = useUserReviews(userId);
  const listsQuery = useGetCreatedLists(userId, { pageSize: 3, order: "!created_at" });
  const suggested = useGetSuggestions({ pageSize: 5, order: "!follower_count" });
  const members = suggested.data?.pages[0]?.content ?? [];
  const ownReviews = reviewsQuery.data?.pages[0]?.content ?? [];
  const recentGames = [...new Map(ownReviews.map(review => [review.game.game_id, review.game])).values()].slice(0,4);
  const catalog = useGames({ pageSize: 4, detail: false, enabled: reviewsQuery.isSuccess && recentGames.length === 0 });
  const lists = listsQuery.data?.pages[0]?.content ?? [];
  const community = useQueries({ queries: members.slice(0,3).map(member => ({
    queryKey: ["reviews", "feed-preview", member.user_id, userId],
    queryFn: () => getUserReviews(member.user_id, { pageSize: 2, order: "!created_at" }),
    enabled: !!userId, retry: false, staleTime: 60_000
  })) });
  const communityReviews = community.flatMap(query => query.data?.content ?? []).sort((a,b) => new Date(b.created_at) - new Date(a.created_at)).slice(0,3);
  const communityPending = community.some(query => query.isPending);
  const communityError = community.some(query => query.isError);
  const games = recentGames.length ? recentGames : catalog.data?.games ?? [];
  return <PageContainer contentClassName="flex flex-col gap-8">
    <header className="relative overflow-hidden rounded-2xl border border-roxo/20 bg-linear-to-br from-roxo/15 via-dark-card to-dark-card p-6 sm:p-8">
      <p className="eyebrow mb-3">Seu espaço gamer</p>
      <h1 className="page-title break-words">{profile?.username ? `Olá, ${profile.username}!` : "Bem-vindo ao Gamerboxd!"}</h1>
      <p className="mt-2 max-w-xl text-sm sm:text-base text-zinc-300">Retome sua jornada, organize suas coleções e descubra o que a comunidade está jogando.</p>
      <div className="mt-5 flex flex-wrap gap-2"><Link to="/games" className="btn-primary">Explorar jogos <ArrowRight size={18}/></Link><Link to={`/profile/${userId}`} className="btn-secondary">Meu perfil</Link></div>
    </header>
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0 flex flex-col gap-8">
        <section className="flex flex-col gap-4">
          <SectionHeader title="Jogos recentes" description={recentGames.length ? "Jogos das suas últimas avaliações." : "Comece sua jornada explorando o catálogo."} to="/games" />
          <QueryState query={reviewsQuery} empty={false}>
            <QueryState query={recentGames.length ? reviewsQuery : catalog} empty={!games.length} emptyTitle="Nenhum jogo disponível">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">{games.map(game => <Card key={game.game_id} game={toCardGame(game)} showStats={false}/>)}</div>
            </QueryState>
          </QueryState>
        </section>
        <section className="flex flex-col gap-4">
          <SectionHeader title="Suas listas" description="Suas coleções criadas mais recentemente." to="/lists" />
          <QueryState query={listsQuery} empty={!lists.length} emptyTitle="Nenhuma lista encontrada" emptyAction={<Link to="/lists" className="btn-primary mt-2">Criar lista</Link>}>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{lists.map(list => <ListCard key={list.list_id} list={list} compact />)}</div>
          </QueryState>
        </section>
        <section className="flex flex-col gap-4">
          <SectionHeader title="Reviews para descobrir" description="Avaliações recentes de uma seleção de membros sugeridos." to="/members" actionLabel="Explorar membros" />
          {suggested.isPending || communityPending ? <Loading /> : suggested.isError || (communityError && !communityReviews.length) ? <ErrorState onRetry={() => {suggested.refetch(); community.forEach(query => query.refetch());}} /> : communityReviews.length ? communityReviews.map(review => <ReviewPreview key={review.review_id} review={review} />) : <EmptyState title="Ainda não há reviews sugeridas"><Link to="/members" className="section-link">Descobrir membros</Link></EmptyState>}
          {communityError && communityReviews.length > 0 && <p className="text-xs text-zinc-400">Algumas avaliações não puderam ser consultadas.</p>}
        </section>
        <section className="flex flex-col gap-4">
          <SectionHeader title="Suas últimas reviews" to={`/profile/${userId}`} actionLabel="Ver perfil" />
          <QueryState query={reviewsQuery} empty={!ownReviews.length} emptyTitle="Você ainda não avaliou um jogo" emptyAction={<Link to="/games" className="btn-primary mt-2">Encontrar um jogo</Link>}>
            {ownReviews.slice(0,2).map(review => <ReviewPreview key={review.review_id} review={review} />)}
          </QueryState>
        </section>
      </div>
      <aside className="min-w-0 xl:sticky xl:top-24 self-start surface-card p-4 flex flex-col gap-4">
        <SectionHeader title="Membros sugeridos" />
        <QueryState query={suggested} empty={!members.length} emptyTitle="Sem sugestões por enquanto" emptyAction="Explore membros e amplie sua rede.">
          <div className="flex flex-col divide-y divide-white/10">{members.map(member => <Link key={member.user_id} to={`/profile/${member.user_id}`} className="group flex items-center gap-3 py-3 min-w-0">
            <span className="size-11 rounded-full bg-white/5 flex items-center justify-center shrink-0 overflow-hidden">{member.pfp ? <img src={member.pfp} alt="" className="size-full object-cover" loading="lazy"/> : <User size={20} className="text-zinc-400"/>}</span>
            <span className="min-w-0 flex-1"><span className="block text-sm font-semibold truncate group-hover:text-roxo">{member.username}</span><span className="text-xs text-zinc-400">{formatNumber(member.followers)} seguidores</span></span>
            <ArrowRight size={16} className="text-zinc-500 shrink-0 group-hover:text-roxo" />
          </Link>)}</div>
        </QueryState>
        <Link to="/members" className="btn-secondary">Explorar membros</Link>
      </aside>
    </div>
  </PageContainer>;
}
