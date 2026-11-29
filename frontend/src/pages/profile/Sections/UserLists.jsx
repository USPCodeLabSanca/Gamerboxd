import { useState } from "react";
import { Link } from "react-router-dom";

import {
  Plus,
  Pencil,
  Bookmark,
  Globe,
  Users,
  Lock,
  Gamepad2,
} from "lucide-react";

import EditListModal from "../Components/EditListModal";

import {
  useGetCreatedLists,
  useGetSavedLists,
  useGetListGames,
} from "../../../hooks/useLists";

import { useMe } from "../../../hooks/useAuth";
import { getErrorMessage } from "../../../api/errors";
import { formatNumber } from "../../../utils/formatters";
import { getPrivacyLabel, isBasicList } from "../../../utils/listUtils";

export default function UserLists({ user }) {
  const { data: me } = useMe();

  const isOwner = me?.user_id === user.user_id;

  const [originFilter, setOriginFilter] = useState("created");

  const [sortBy, setSortBy] = useState("!created_at");

  const [modalOpen, setModalOpen] = useState(false);

  const [editingListId, setEditingListId] = useState(null);

  const showingSaved = isOwner && originFilter === "saved";

  const createdQuery = useGetCreatedLists(user.user_id, {
    pageSize: 10,
    order: sortBy,
  });

  const savedQuery = useGetSavedLists(
    {
      pageSize: 10,
      order: sortBy,
    },
    showingSaved,
  );

  const query = showingSaved ? savedQuery : createdQuery;

  const lists = query.data?.pages.flatMap((page) => page.content) ?? [];

  function openCreateModal() {
    setEditingListId(null);
    setModalOpen(true);
  }

  function openEditModal(listId) {
    setEditingListId(listId);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingListId(null);
  }

  return (
    <section className="w-full flex flex-col gap-6">
      {modalOpen && isOwner && (
        <EditListModal listId={editingListId} onClose={closeModal} />
      )}

      {/* Cabeçalho */}
      <div
        className="
                flex flex-col sm:flex-row
                sm:items-center justify-between gap-4
                border-b border-white/10 pb-4
            "
      >
        <h2 className="text-xl text-white/75">
          {isOwner ? "Suas listas" : `Listas de ${user.username}`}
        </h2>

        {isOwner && (
          <button
            type="button"
            onClick={openCreateModal}
            className="
                            flex items-center justify-center gap-2
                            px-4 py-2 rounded-lg
                            bg-roxo hover:brightness-110
                            text-sm font-medium
                            hover:cursor-pointer
                        "
          >
            <Plus size={18} />
            Adicionar lista
          </button>
        )}
      </div>

      {/* Filtros */}
      <div
        className="
                flex flex-wrap items-center justify-between gap-3
            "
      >
        <div className="flex gap-2">
          <button
            onClick={() => setOriginFilter("created")}
            className={`
                            px-4 py-2 rounded-md text-sm
                            transition-colors
                            hover:cursor-pointer
                            ${
                              !showingSaved
                                ? "bg-roxo text-white"
                                : "bg-white/5 text-zinc-400 hover:border-2 hover:border-roxo"
                            }
                        `}
          >
            Criadas
          </button>

          {isOwner && (
            <button
              onClick={() => setOriginFilter("saved")}
              className={`
                                px-4 py-2 rounded-md text-sm
                                transition-colors
                                hover:cursor-pointer
                                ${
                                  showingSaved
                                    ? "bg-roxo text-white"
                                    : "bg-white/5 text-zinc-400 hover:border-2 hover:border-roxo"
                                }
                            `}
            >
              Salvas
            </button>
          )}
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Ordenar listas"
          className="
                        bg-zinc-900 border border-white/10
                        rounded-lg px-3 py-2 text-sm
                        text-white/80 outline-none hover:cursor-pointer
                    "
        >
          <option value="!created_at">Mais recentes</option>

          <option value="created_at">Mais antigas</option>

          <option value="name">Nome (A-Z)</option>

          <option value="!name">Nome (Z-A)</option>
        </select>
      </div>

      {/* Listagem */}
      {query.isLoading && (
        <p className="text-zinc-400 py-10 text-center">Carregando listas...</p>
      )}

      {query.isError && (
        <p className="text-red-400 text-sm">{getErrorMessage(query.error)}</p>
      )}

      {!query.isLoading && !query.isError && lists.length === 0 && (
        <p className="text-zinc-500 py-12 text-center">
          Nenhuma lista disponível.
        </p>
      )}

      <div className="flex flex-col gap-4">
        {lists.map((list) => (
          <UserListRow
            key={list.list_id}
            list={list}
            canEdit={me?.user_id === list.creator.user_id}
            onEdit={() => openEditModal(list.list_id)}
          />
        ))}
      </div>

      {query.hasNextPage && (
        <button
          onClick={() => query.fetchNextPage()}
          disabled={query.isFetchingNextPage}
          className="
                        mx-auto px-5 py-2
                        border border-white/10
                        rounded-lg text-sm
                        hover:bg-white/5
                        disabled:opacity-50
                    "
        >
          {query.isFetchingNextPage ? "Carregando..." : "Mostrar mais"}
        </button>
      )}
    </section>
  );
}

function UserListRow({ list, canEdit, onEdit }) {
  const { data } = useGetListGames(list.list_id, {
    pageSize: 4,
    order: "!created_at",
  });

  const games = data?.pages[0]?.content ?? [];

  const total = data?.pages[0]?.total;

  const PrivacyIcon =
    list.privacy === 0 ? Globe : list.privacy === 20 ? Users : Lock;

  return (
    <article
      className="
            flex flex-col sm:flex-row
            items-start sm:items-center gap-4
            p-4 rounded-xl
            border border-white/10
            bg-white/5 hover:border-white/20
            transition-colors
        "
    >
      {/* Prévia dos jogos */}
      <Link to={`/lists/${list.list_id}`} className="shrink-0">
        <OverlappingCovers games={games} />
      </Link>

      {/* Informações */}
      <div className="flex-1 min-w-0 flex flex-col gap-2">
        <Link
          to={`/lists/${list.list_id}`}
          className="
                        text-white font-semibold
                        hover:text-purple-400
                        transition-colors
                    "
        >
          {list.name}
        </Link>

        <p className="text-zinc-400 text-xs">
          por{" "}
          <Link
            to={`/profile/${list.creator.user_id}`}
            className="hover:text-purple-400"
          >
            @{list.creator.username}
          </Link>
        </p>

        <div
          className="
                    flex flex-wrap items-center gap-4
                    text-xs text-zinc-400
                "
        >
          <span className="flex items-center gap-1.5">
            <PrivacyIcon size={15} />

            {getPrivacyLabel(list.privacy)}
          </span>

          <span className="flex items-center gap-1.5">
            <Bookmark size={15} />

            {formatNumber(list.saves_count)}
          </span>

          <span className="flex items-center gap-1.5">
            <Gamepad2 size={15} />

            {total != null ? `${total} jogos` : "—"}
          </span>
        </div>

        {isBasicList(list) && (
          <span className="text-xs text-purple-400">Lista automática</span>
        )}
      </div>

      {/* Edição */}
      {canEdit && (
        <button
          type="button"
          onClick={onEdit}
          title="Editar lista"
          aria-label={`Editar ${list.name}`}
          className="
                        p-2 rounded-lg text-zinc-400
                        hover:bg-white/10
                        hover:text-purple-400
                        transition-colors
                    "
        >
          <Pencil size={20} />
        </button>
      )}
    </article>
  );
}

function OverlappingCovers({ games }) {
  return (
    <div className="flex items-center min-w-40">
      {games.length === 0 ? (
        <div
          className="
                    w-40 h-20 rounded-lg
                    bg-black/20 border border-white/10
                    flex items-center justify-center
                    text-zinc-500
                "
        >
          <Gamepad2 size={30} />
        </div>
      ) : (
        games.slice(0, 4).map((game, index) => (
          <div
            key={game.game_id}
            className="
                            relative w-24 aspect-video
                            overflow-hidden rounded-lg
                            border border-zinc-700
                            bg-zinc-800 shadow-2xl
                            hover:-translate-y-1
                            transition-transform
                        "
            style={{
              marginLeft: index === 0 ? 0 : -50,
              zIndex: games.length - index,
            }}
          >
            {game.picture ? (
              <img
                src={game.picture}
                alt={game.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                className="
                                w-full h-full
                                flex items-center justify-center
                            "
              >
                <Gamepad2 size={18} />
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
