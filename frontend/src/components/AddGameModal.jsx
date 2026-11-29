import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X, Plus, Check } from "lucide-react";

import { useGames } from "../hooks/useGames";
import { useAddGameToList } from "../hooks/useLists";
import { useDebounce } from "../hooks/useDebounce";
import { getErrorMessage } from "../api/errors";

export default function AddGameModal({ listId, onClose }) {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search.trim());

  useEffect(() => {
    const previous = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  return createPortal(
    <div
      className="
            fixed inset-0 z-[100]
            bg-black/70 backdrop-blur-sm
            flex items-center justify-center p-4
        "
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Adicionar jogos"
        className="
                    w-full max-w-lg max-h-[85vh]
                    overflow-y-auto custom-scrollbar
                    bg-dark-card border border-white/10
                    rounded-2xl p-6 text-white
                    flex flex-col gap-5
                "
      >
        <header className="flex items-center justify-between">
          <h2 className="section-title">Adicionar jogos</h2>

          <button
            type="button"
            aria-label="Fechar"
            onClick={onClose}
            className="text-zinc-400 hover:text-white"
          >
            <X size={22} />
          </button>
        </header>

        <input
          autoFocus
          aria-label="Pesquisar jogos"
          className="input-field w-full"
          placeholder="Digite o nome do jogo..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {debouncedSearch && (
          <GameResults
            key={debouncedSearch}
            listId={listId}
            search={debouncedSearch}
          />
        )}

        {!debouncedSearch && (
          <p className="text-sm text-zinc-500 text-center py-8">
            Pesquise um jogo para adicioná-lo à lista.
          </p>
        )}

        <button className="btn-secondary" onClick={onClose}>
          Concluir
        </button>
      </div>
    </div>,
    document.body,
  );
}

function GameResults({ listId, search }) {
  const [page, setPage] = useState(1);
  const [added, setAdded] = useState([]);

  const query = useGames({
    search,
    page,
    pageSize: 8,
  });

  const add = useAddGameToList(listId);

  const games = query.data?.games ?? [];
  const totalPages = Math.ceil((query.data?.total ?? 0) / 8);

  function handleAdd(gameId) {
    add.mutate(gameId, {
      onSuccess: () => {
        setAdded((prev) => [...prev, gameId]);
      },
    });
  }

  if (query.isLoading) {
    return <p className="text-sm text-zinc-400">Buscando...</p>;
  }

  if (query.isError) {
    return (
      <p role="alert" className="text-sm text-red-400">
        {getErrorMessage(query.error)}
      </p>
    );
  }

  return (
    <>
      {games.length === 0 && (
        <p className="text-sm text-zinc-400">Nenhum jogo encontrado.</p>
      )}

      <div className="flex flex-col gap-2">
        {games.map((game) => {
          const isAdded = added.includes(game.game_id);

          return (
            <button
              key={game.game_id}
              type="button"
              disabled={isAdded || add.isPending || query.isPlaceholderData}
              onClick={() => handleAdd(game.game_id)}
              className="
                                flex items-center gap-3 p-2
                                rounded-lg text-left
                                hover:bg-white/5 transition-colors
                                disabled:opacity-50
                            "
            >
              <div className="w-20 aspect-video shrink-0 rounded-md bg-white/5 overflow-hidden">
                {game.picture && (
                  <img
                    src={game.picture}
                    alt=""
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>

              <span className="flex-1 min-w-0 text-sm truncate">
                {game.title}
              </span>

              {isAdded ? (
                <Check size={18} className="text-green-400" />
              ) : (
                <Plus size={18} className="text-roxo" />
              )}
            </button>
          );
        })}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-2">
          <button
            className="btn-secondary"
            disabled={page === 1 || query.isFetching}
            onClick={() => setPage((p) => p - 1)}
          >
            Anterior
          </button>

          <span className="text-xs text-zinc-400">
            {page} de {totalPages}
          </span>

          <button
            className="btn-secondary"
            disabled={page >= totalPages || query.isFetching}
            onClick={() => setPage((p) => p + 1)}
          >
            Próxima
          </button>
        </div>
      )}

      {add.isError && (
        <p role="alert" className="text-sm text-red-400">
          {getErrorMessage(add.error)}
        </p>
      )}
    </>
  );
}
