import { Link } from "react-router-dom";
import Review from "../../components/gameReview";
import ListCard from "../../components/ListCard";
import { useSearchReviews } from "../../hooks/useReviews";
import { useSearchLists } from "../../hooks/useLists";
import { getErrorMessage } from "../../api/errors";

export default function Feed() {
  const reviews = useSearchReviews({ pageSize: 5, order: "!created_at" });
  const lists = useSearchLists({ pageSize: 4, order: "!save_count" });
  return <main className="page-container text-white">
    <div className="page-content flex flex-col gap-10">
      <header><h1 className="page-title">Comunidade</h1><p className="text-zinc-400 mt-2">Descubra o que outros jogadores estão jogando e compartilhando.</p></header>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section className="min-w-0 flex flex-col gap-6">
          <h2 className="section-title">Reviews recentes</h2>
          <QueryState query={reviews} empty="Nenhuma review disponível." />
          {reviews.data?.pages.flatMap(page => page.content).map(review => <div key={review.review_id} className="border-b border-white/10 pb-6"><Review review={review} /></div>)}
          {reviews.hasNextPage && <button type="button" className="btn-secondary" disabled={reviews.isFetching} onClick={() => reviews.fetchNextPage()}>Carregar mais</button>}
        </section>
        <aside className="min-w-0 flex flex-col gap-4">
          <h2 className="section-title">Listas populares</h2>
          <QueryState query={lists} empty="Nenhuma lista disponível." />
          {lists.data?.pages[0]?.content.map(list => <ListCard key={list.list_id} list={list} compact loadPreview={false} />)}
          <Link to="/lists" className="btn-secondary">Explorar listas</Link>
        </aside>
      </div>
    </div>
  </main>;
}

function QueryState({ query, empty }) {
  if (query.isLoading) return <p className="text-zinc-400">Carregando...</p>;
  if (query.isError) return <div role="alert" className="text-red-400">{getErrorMessage(query.error)} <button type="button" className="btn-secondary" onClick={() => query.refetch()}>Tentar novamente</button></div>;
  if (query.isSuccess && !query.data.pages[0]?.content.length) return <p className="text-zinc-400">{empty}</p>;
  return null;
}
