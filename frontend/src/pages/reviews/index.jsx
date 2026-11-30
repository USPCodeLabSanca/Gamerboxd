import { useState } from "react";
import { useLocation } from "react-router-dom";
import Review from "../../components/gameReview";
import Pagination from "../../components/Pagination";
import { useSearchReviews } from "../../hooks/useReviews";
import { useDebounce } from "../../hooks/useDebounce";
import { useCursorPagination } from "../../hooks/useCursorPagination";
import { getErrorMessage } from "../../api/errors";

const PAGE_SIZE = 10;
export default function ReviewsPage() {
  const location = useLocation();
  return <ReviewsSearch key={location.search} initialSearch={new URLSearchParams(location.search).get("q") ?? ""} />;
}
function ReviewsSearch({ initialSearch }) {
  const [search, setSearch] = useState(initialSearch);
  const [order, setOrder] = useState("!like_count");
  const term = useDebounce(search.trim(), 350);
  return <main className="page-container text-white"><div className="page-content flex flex-col gap-6">
    <header><h1 className="page-title">Reviews da comunidade</h1><p className="text-zinc-400 mt-2">Descubra o que outros jogadores pensam sobre seus jogos favoritos.</p></header>
    <div className="flex flex-wrap gap-3">
      <input className="input-field" aria-label="Buscar reviews por jogo" placeholder="Buscar pelo título do jogo..." value={search} onChange={event => setSearch(event.target.value)} />
      <select className="input-field bg-dark-card" aria-label="Ordenar reviews" value={order} onChange={event => setOrder(event.target.value)}>
        <option value="!like_count">Mais curtidas</option><option value="!created_at">Mais recentes</option><option value="created_at">Mais antigas</option><option value="title">Título (A-Z)</option>
      </select>
    </div>
    <Results key={JSON.stringify([term,order])} search={term} order={order} />
  </div></main>;
}
function Results({ search, order }) {
  const query = useSearchReviews({ pageSize: PAGE_SIZE, search, order });
  const pagination = useCursorPagination(query, PAGE_SIZE);
  if (query.isLoading) return <p role="status">Carregando reviews...</p>;
  return <>
    {query.isError && <div role="alert" className="text-red-400">{getErrorMessage(query.error)} <button type="button" className="btn-secondary" onClick={() => query.refetch()}>Tentar novamente</button></div>}
    {query.isSuccess && !pagination.items.length && <p className="text-zinc-400">Nenhuma review encontrada.</p>}
    {pagination.items.map(review => <div key={review.review_id} className="border-b border-white/10 pb-6"><Review review={review} /></div>)}
    {pagination.items.length > 0 && <Pagination page={pagination.page} totalPages={pagination.totalPages} onPrevious={pagination.previous} onNext={pagination.next} canGoNext={pagination.canGoNext} loading={pagination.loading} busy={query.isFetching} />}
  </>;
}
