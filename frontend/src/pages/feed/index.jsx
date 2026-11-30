import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, User } from "lucide-react";
import Card from "../../components/gameCard";
import Review from "../../components/gameReview";
import ListCard from "../../components/ListCard";
import { useGames } from "../../hooks/useGames";
import { useSearchReviews } from "../../hooks/useReviews";
import { useSearchLists } from "../../hooks/useLists";
import { useGetSuggestions, useGetUser } from "../../hooks/useUsers";
import { useMe } from "../../hooks/useAuth";
import { toCardGame } from "../../services/gameService";
import { getErrorMessage } from "../../api/errors";
import { getAvatarUrl } from "../../utils/profileImages";

export default function Feed() {
  const { data: me } = useMe();
  const { data: profile } = useGetUser(me?.user_id);
  const [order, setOrder] = useState("!created_at");
  const games = useGames({ pageSize: 6, detail: false });
  const reviews = useSearchReviews({ pageSize: 5, order });
  const lists = useSearchLists({ pageSize: 3, order: "!save_count" });
  const suggestions = useGetSuggestions({ pageSize: 5, order: "!follower_count" });
  const reviewItems = reviews.data?.pages.flatMap(page => page.content) ?? [];
  const listItems = lists.data?.pages[0]?.content ?? [];
  const members = suggestions.data?.pages[0]?.content ?? [];
  const gameItems = games.data?.games ?? [];

  return <main className="page-container text-white">
    <div className="page-content flex flex-col gap-12">
      <header className="border-b border-white/10 pb-7 flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="mt-3 text-3xl md:text-5xl font-bold tracking-tight">Olá{profile?.username ? `, ${profile.username}` : ""}.</h1>
          <p className="mt-3 text-white/80 font-semibold">O que vamos jogar hoje?</p>
        </div>
        <Link className="btn-secondary" to={`/profile/${me.user_id}`}>Meu perfil <ArrowUpRight size={16} /></Link>
      </header>

      <section>
        <SectionHeading title="Explore novos jogos" to="/games" label="Ver catálogo" />
        <QueryState query={games} empty={!gameItems.length} message="Nenhum jogo disponível." />
        <div className="flex gap-4 overflow-x-auto pb-4 snap-x custom-scrollbar">
          {gameItems.map(game => <div key={game.game_id} className="w-44 sm:w-52 shrink-0 snap-start"><Card game={toCardGame(game)} status={false} /></div>)}
        </div>
      </section>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section className="min-w-0">
          <SectionHeading title="Atividade da comunidade" to="/reviews" label="Todas as reviews" />
          <div className="flex gap-5 border-b border-white/10 mb-6" aria-label="Ordenar reviews">
            {[["!created_at","Recentes"],["!like_count","Mais curtidas"]].map(([value,label]) =>
              <button key={value} type="button" aria-pressed={order === value} onClick={() => setOrder(value)} className={`pb-3 border-b-2 text-sm font-medium transition-colors ${order === value ? "border-roxo text-roxo" : "border-transparent text-zinc-400 hover:text-white"}`}>{label}</button>
            )}
          </div>
          <QueryState query={reviews} empty={!reviewItems.length} message="Ainda não há reviews disponíveis." />
          <div className="flex flex-col gap-6">
            {reviewItems.map(review => <div key={review.review_id} className="border-b border-white/10 pb-6"><Review review={review} /></div>)}
          </div>
          {reviews.hasNextPage && <button type="button" className="btn-secondary mt-6 w-full" disabled={reviews.isFetching} onClick={() => reviews.fetchNextPage()}>{reviews.isFetchingNextPage ? "Carregando..." : "Mais reviews"}</button>}
        </section>

        <aside className="min-w-0 flex flex-col gap-10">
          <section>
            <SectionHeading title="Membros sugeridos" to="/members" label="Ver membros" />
            <QueryState query={suggestions} empty={!members.length} message="Nenhuma sugestão por enquanto. Explore os membros para encontrar novos amigos." />
            <div className="divide-y divide-white/10">
              {members.map(member => <Link key={member.user_id} to={`/profile/${member.user_id}`} className="flex items-center gap-3 py-4 group">
                <div className="size-11 rounded-full overflow-hidden bg-white/5 shrink-0 flex items-center justify-center">
                  {getAvatarUrl(member.pfp) ? <img src={getAvatarUrl(member.pfp)} alt="" loading="lazy" className="size-full object-cover" /> : <User size={22} className="text-zinc-400" />}
                </div>
                <div className="min-w-0 flex-1"><p className="font-medium truncate group-hover:text-roxo">{member.username}</p><p className="text-xs text-zinc-400">{member.followers ?? 0} seguidores</p></div>
                <ArrowUpRight size={16} className="text-zinc-500 group-hover:text-roxo" />
              </Link>)}
            </div>
          </section>
          <section className="flex flex-col gap-4">
            <SectionHeading title="Listas populares" to="/lists" label="Ver listas" />
            <QueryState query={lists} empty={!listItems.length} message="Nenhuma lista disponível." />
            {listItems.map(list => <ListCard key={list.list_id} list={list} compact loadPreview={false} />)}
          </section>
        </aside>
      </div>
    </div>
  </main>;
}

function SectionHeading({ title, to, label }) {
  return <header className="flex flex-wrap items-center justify-between gap-2 mb-4">
    <h2 className="text-lg font-semibold">{title}</h2>
    <Link to={to} className="inline-flex gap-1 items-center text-xs text-zinc-400 hover:text-roxo">{label}<ArrowUpRight size={14} /></Link>
  </header>;
}

function QueryState({ query, empty, message }) {
  if (query.isLoading) return <p role="status" className="text-zinc-400 py-4">Carregando...</p>;
  if (query.isError) return <div role="alert" className="text-red-400 text-sm py-4">{getErrorMessage(query.error)} <button type="button" className="btn-secondary" onClick={() => query.refetch()}>Tentar novamente</button></div>;
  if (query.isSuccess && empty) return <p className="text-zinc-400 text-sm py-4">{message}</p>;
  return null;
}