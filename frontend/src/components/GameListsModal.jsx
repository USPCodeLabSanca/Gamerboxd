import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";

import { X, Plus, Check, ListMusic, Minus } from "lucide-react";

import { useAddGameToList, useRemoveGameFromList } from "../hooks/useLists";

import { isBasicList, getPrivacyLabel } from "../utils/listUtils";

import { getErrorMessage } from "../api/errors";

export default function GameListsModal({
  game,
  lists,
  memberships,
  onClose,
  hasNextPage,
  fetchNextPage,
  isFetching,
  isLoading,
  error,
}) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;

      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const customLists = lists
    .map((list, index) => ({
      list,
      membership: memberships[index],
    }))
    .filter((item) => !isBasicList(item.list));

  return createPortal(
    <div
      onClick={onClose}
      className="
                fixed inset-0 z-100
                bg-black/70 backdrop-blur-sm
                flex items-center justify-center p-4
            "
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Adicionar jogo às listas"
        onClick={(event) => event.stopPropagation()}
        className="
                    w-full max-w-lg max-h-[85vh]
                    overflow-y-auto custom-scrollbar
                    bg-dark-card rounded-2xl
                    border border-white/10
                    p-6 text-white
                    flex flex-col gap-5
                "
      >
        {/* Cabeçalho */}
        <header
          className="
                    flex items-start justify-between gap-3
                "
        >
          <div className="flex flex-col gap-2">
            <h2 className="section-title">Adicionar às listas</h2>

            <p className="text-sm text-zinc-400">
              Gerencie as listas que contêm {game.title}.
            </p>
          </div>

          <button
            autoFocus
            type="button"
            aria-label="Fechar modal"
            onClick={onClose}
            className="
                            text-zinc-400 hover:text-white
                            cursor-pointer transition-colors
                        "
          >
            <X size={24} />
          </button>
        </header>

        {/* Preview do jogo */}
        <div
          className="
                    flex items-center gap-4
                    bg-white/5 rounded-xl p-3
                "
        >
          {game.url && (
            <img
              src={game.url}
              alt={game.title}
              className="
                                w-28 aspect-video object-cover
                                rounded-lg shrink-0
                            "
            />
          )}

          <div className="min-w-0">
            <h3 className="font-semibold wrap-break-word">{game.title}</h3>

            <p className="text-sm text-zinc-400">{game.year}</p>
          </div>
        </div>

        {/* Listas disponíveis */}
        <div className="flex flex-col gap-2">
          {isLoading && (
            <p className="text-sm text-zinc-400 py-4">Carregando listas...</p>
          )}

          {error && (
            <p role="alert" className="text-sm text-red-400">
              {getErrorMessage(error)}
            </p>
          )}

          {customLists.map(({ list, membership }) => (
            <GameListOption
              key={list.list_id}
              list={list}
              game={game}
              membership={membership}
            />
          ))}

          {!isLoading && !error && customLists.length === 0 && (
            <p className="text-sm text-zinc-400 py-4">
              {hasNextPage
                ? "Nenhuma lista personalizada nesta seleção."
                : "Nenhuma lista personalizada encontrada."}
            </p>
          )}
        </div>

        {hasNextPage && (
          <button
            type="button"
            className="btn-secondary"
            disabled={isFetching}
            onClick={() => fetchNextPage()}
          >
            {isFetching ? "Carregando..." : "Mostrar mais listas"}
          </button>
        )}

        <Link to="/lists" onClick={onClose} className="btn-secondary">
          <Plus size={18} />
          Gerenciar ou criar listas
        </Link>

        <p className="text-xs text-zinc-500">
          As listas de favoritos e completados são gerenciadas através das
          avaliações.
        </p>

        <button type="button" className="btn-primary" onClick={onClose}>
          Concluir
        </button>
      </div>
    </div>,

    document.body,
  );
}

function GameListOption({ list, game, membership }) {
  const add = useAddGameToList(list.list_id);
  const remove = useRemoveGameFromList(list.list_id);

  const included = membership?.data === true;

  const checking = membership?.isPending || membership?.isFetching;

  const pending = add.isPending || remove.isPending;

  const error = add.error || remove.error;

  function handleToggle() {
    if (checking || pending || membership?.isError) {
      return;
    }

    add.reset();
    remove.reset();

    if (included) {
      remove.mutate(game.id);
    } else {
      add.mutate(game.id);
    }
  }

  return (
    <div
      className="
            flex flex-col gap-2
            border border-white/10 rounded-xl p-3
        "
    >
      <div className="flex items-center gap-3">
        <div
          className="
                    w-10 h-10 shrink-0 rounded-lg
                    bg-white/5 flex items-center justify-center
                "
        >
          <ListMusic size={20} className="text-zinc-400" />
        </div>

        <div className="flex-1 min-w-0">
          <Link
            to={`/lists/${list.list_id}`}
            className="
                            text-sm font-medium wrap-break-word
                            hover:text-roxo transition-colors
                        "
          >
            {list.name}
          </Link>

          <p className="text-xs text-zinc-500 mt-1">
            {getPrivacyLabel(list.privacy)}
          </p>
        </div>

        <button
          type="button"
          disabled={checking || pending || membership?.isError}
          onClick={handleToggle}
          aria-pressed={included}
          className={included ? "btn-danger shrink-0" : "btn-primary shrink-0"}
        >
          {checking || pending ? (
            "Aguarde..."
          ) : included ? (
            <>
              <Minus size={16} />
              Remover
            </>
          ) : (
            <>
              <Plus size={16} />
              Adicionar
            </>
          )}
        </button>
      </div>

      {included && !membership?.isError && (
        <span
          className="
                    flex items-center gap-1
                    text-xs text-green-400
                "
        >
          <Check size={14} />
          Jogo presente na lista
        </span>
      )}

      {membership?.isError && (
        <div className="flex flex-col gap-2">
          <p className="text-xs text-red-400">
            Não foi possível verificar esta lista.
          </p>

          <button
            type="button"
            className="btn-secondary"
            onClick={() => membership.refetch()}
          >
            Tentar novamente
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="text-xs text-red-400">
          {getErrorMessage(error)}
        </p>
      )}
    </div>
  );
}
