import { useState } from "react";
import { Search, Gamepad2, ChevronLeft, ChevronRight } from "lucide-react";

import Card from "../../../components/gameCard";
import { toCardGame } from "../../../services/gameService";
import { useGetListGames } from "../../../hooks/useLists";
import { useDebounce } from "../../../hooks/useDebounce";
import { getErrorMessage } from "../../../api/errors";

const PAGE_SIZE = 12;

export default function FullGameList({ list, title }) {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);

  if (!list) {
    return (
      <p className="text-zinc-400 text-center py-16">
        Esta lista não está disponível.
      </p>
    );
  }

  return (
    <section className="w-full flex flex-col gap-6">
      <div
        className="
                flex flex-col sm:flex-row
                items-center justify-between gap-4
                border-b border-white/10 pb-4
            "
      >
        <h2 className="text-xl text-white/70">{title}</h2>

        <div
          className="
                    flex items-center gap-2
                    bg-white/5 border border-white/10
                    rounded-lg px-3 py-2
                    focus-within:border-roxo
                "
        >
          <Search size={18} className="text-zinc-400" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar jogo..."
            aria-label="Buscar jogo"
            className="
                            bg-transparent text-white
                            text-sm outline-none w-full
                        "
          />
        </div>
      </div>

      <GameListContent
        key={`${list.list_id}-${debouncedSearch.trim()}`}
        listId={list.list_id}
        search={debouncedSearch.trim()}
      />
    </section>
  );
}

function GameListContent({ listId, search }) {
  const [page, setPage] = useState(1);

  const {
    data,
    isLoading,
    isError,
    error,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetching,
  } = useGetListGames(listId, {
    pageSize: PAGE_SIZE,
    search: search || null,
    order: "!created_at",
  });

  const pages = data?.pages ?? [];

  const total = pages[0]?.total ?? 0;

  const totalPages = Math.ceil(total / PAGE_SIZE);

  const currentPage = Math.min(page, Math.max(1, pages.length));

  const games = pages[currentPage - 1]?.content ?? [];

  const canGoNext = currentPage < pages.length || hasNextPage;

  async function handleNextPage() {
    if (currentPage < pages.length) {
      setPage(currentPage + 1);
      return;
    }

    if (hasNextPage && !isFetching) {
      const result = await fetchNextPage();

      if (result.isSuccess && result.data?.pages.length > currentPage) {
        setPage(currentPage + 1);
      }
    }
  }

  if (isLoading) {
    return (
      <p className="text-zinc-400 text-center py-16">Carregando jogos...</p>
    );
  }

  if (isError && !data) {
    return (
      <p className="text-red-400 text-center py-16">{getErrorMessage(error)}</p>
    );
  }

  return (
    <>
      <p className="text-sm text-zinc-400">{total} jogos encontrados</p>

      {games.length === 0 ? (
        <div
          className="
                    flex flex-col items-center
                    justify-center gap-3 py-16
                    text-zinc-500
                "
        >
          <Gamepad2 size={40} />

          <p>Nenhum jogo encontrado.</p>
        </div>
      ) : (
        <div
          className="
                    grid grid-cols-2
                    md:grid-cols-3 lg:grid-cols-4
                    gap-4 md:gap-6
                "
        >
          {games.map((game) => (
            <Card
              key={game.game_id}
              game={toCardGame(game)}
              status={false}
              showStats={false}
            />
          ))}
        </div>
      )}

      {isError && data && (
        <p className="text-red-400 text-sm">{getErrorMessage(error)}</p>
      )}

      {totalPages > 0 && (
        <div
          className="
                    flex items-center justify-center
                    gap-6 mt-6
                "
        >
          <button
            type="button"
            aria-label="Página anterior"
            disabled={currentPage === 1 || isFetchingNextPage}
            onClick={() => setPage(currentPage - 1)}
            className="
                            p-2 rounded-lg bg-white/5
                            hover:bg-roxo transition-colors
                            disabled:opacity-30
                            disabled:cursor-not-allowed
                        "
          >
            <ChevronLeft size={24} />
          </button>

          <span className="text-zinc-400 text-sm">
            {isFetchingNextPage
              ? "Carregando..."
              : `Página ${currentPage} de ${totalPages}`}
          </span>

          <button
            type="button"
            aria-label="Próxima página"
            disabled={!canGoNext || isFetching}
            onClick={handleNextPage}
            className="
                            p-2 rounded-lg bg-white/5
                            hover:bg-roxo transition-colors
                            disabled:opacity-30
                            disabled:cursor-not-allowed
                        "
          >
            <ChevronRight size={24} />
          </button>
        </div>
      )}
    </>
  );
}
