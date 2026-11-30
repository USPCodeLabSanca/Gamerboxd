import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";

import { Bookmark, Pencil, Plus, Trash2, Gamepad2 } from "lucide-react";

import Card from "../../components/gameCard";
import Pagination from "../../components/Pagination";

import EditListModal from "../profile/Components/EditListModal";
import AddGameModal from "../../components/AddGameModal";

import {
  useGetList,
  useGetListGames,
  useDeleteList,
  useSaveList,
  useUnsaveList,
  useRemoveGameFromList,
} from "../../hooks/useLists";

import { useMe } from "../../hooks/useAuth";
import { useDebounce } from "../../hooks/useDebounce";
import { useCursorPagination } from "../../hooks/useCursorPagination";
import { getErrorMessage } from "../../api/errors";
import { toCardGame } from "../../services/gameService";

import { getPrivacyLabel, isBasicList } from "../../utils/listUtils";

const PAGE_SIZE = 12;

export default function ListDetail() {
  const { id } = useParams();

  const query = useGetList(id);

  return (
    <div className="page-container">
      <main className="page-content">
        <Link to="/lists" className="text-sm text-zinc-400 hover:text-roxo">
          ← Voltar para listas
        </Link>

        {query.isLoading ? (
          <p className="py-16 text-center text-zinc-400">Carregando lista...</p>
        ) : query.isError ? (
          <p role="alert" className="py-16 text-center text-red-400">
            {getErrorMessage(query.error)}
          </p>
        ) : (
          query.data && <ListContent key={id} list={query.data} />
        )}
      </main>
    </div>
  );
}

function ListContent({ list }) {
  const navigate = useNavigate();
  const { data: me } = useMe();

  const [editOpen, setEditOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [order, setOrder] = useState("!created_at");

  const debouncedSearch = useDebounce(search.trim());

  const isOwner = me?.user_id === list.creator.user_id;
  const basicList = isBasicList(list);

  const canManageGames = isOwner && !basicList;
  const saved = list.rel === 50;

  const save = useSaveList(list.list_id);
  const unsave = useUnsaveList(list.list_id);
  const remove = useDeleteList(list.list_id);

  const pending = save.isPending || unsave.isPending || remove.isPending;

  const error = save.error || unsave.error || remove.error;

  function handleSave() {
    if (!me) {
      navigate("/login");
      return;
    }

    if (saved) unsave.mutate();
    else save.mutate();
  }

  function handleDelete() {
    if (!canManageGames) return;

    const confirmed = window.confirm(
      `Deseja excluir permanentemente a lista "${list.name}"?`,
    );

    if (!confirmed) return;

    remove.mutate(undefined, {
      onSuccess: () => navigate("/lists"),
    });
  }

  return (
    <div className="flex flex-col gap-8 mt-6">
      {editOpen && isOwner && (
        <EditListModal
          listId={list.list_id}
          onClose={() => setEditOpen(false)}
        />
      )}

      {addOpen && canManageGames && (
        <AddGameModal listId={list.list_id} onClose={() => setAddOpen(false)} />
      )}

      {/* Cabeçalho */}
      <header
        className="
                relative rounded-2xl overflow-hidden
                bg-dark-card border border-white/10
            "
      >
        {list.cover_picture && (
          <div className="relative h-48 md:h-72">
            <img
              src={list.cover_picture}
              alt=""
              className="w-full h-full object-cover"
            />
            <div
              className="
                            absolute inset-0
                            bg-linear-to-t from-dark-card to-transparent
                        "
            />
          </div>
        )}

        <div className="p-6 flex flex-col gap-4">
          <h1 className="page-title break-words">{list.name}</h1>

          {list.description && (
            <p
              className="
                            text-sm text-zinc-300
                            whitespace-pre-wrap break-words
                        "
            >
              {list.description}
            </p>
          )}

          <Link
            to={`/profile/${list.creator.user_id}`}
            className="text-sm text-roxo hover:underline"
          >
            por @{list.creator.username}
          </Link>

          <div className="flex flex-wrap gap-4 text-sm text-zinc-400">
            <span>{getPrivacyLabel(list.privacy)}</span>
            <span>{list.games_count} jogos</span>
            <span>{list.saves_count} salvamentos</span>
            <span>Criada em {list.created_at}</span>
          </div>

          {basicList && (
            <p className="text-xs text-zinc-400">
              Lista automática, gerenciada através das avaliações.
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            {!isOwner && (
              <button
                className="btn-primary"
                disabled={pending}
                onClick={handleSave}
                aria-pressed={saved}
              >
                <Bookmark size={18} fill={saved ? "currentColor" : "none"} />
                {pending ? "Aguarde..." : saved ? "Dessalvar" : "Salvar lista"}
              </button>
            )}

            {canManageGames && (
              <button
                className="btn-primary"
                disabled={pending}
                onClick={() => setAddOpen(true)}
              >
                <Plus size={18} />
                Adicionar jogo
              </button>
            )}

            {isOwner && (
              <button
                className="btn-secondary"
                disabled={pending}
                onClick={() => setEditOpen(true)}
              >
                <Pencil size={16} />
                Editar lista
              </button>
            )}

            {canManageGames && (
              <button
                className="btn-danger"
                disabled={pending}
                onClick={handleDelete}
              >
                <Trash2 size={16} />
                Excluir lista
              </button>
            )}
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-400">
              {getErrorMessage(error)}
            </p>
          )}
        </div>
      </header>

      {/* Filtros dos jogos */}
      <div
        className="
                flex flex-wrap justify-between items-center gap-3
                border-b border-white/10 pb-4
            "
      >
        <h2 className="section-title">Jogos da lista</h2>

        <div className="flex flex-wrap gap-2">
          <input
            className="input-field"
            placeholder="Buscar jogo..."
            aria-label="Buscar jogo na lista"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="input-field bg-dark-card"
            aria-label="Ordenar jogos"
            value={order}
            onChange={(e) => setOrder(e.target.value)}
          >
            <option value="!created_at">Adicionados recentemente</option>
            <option value="created_at">Adicionados primeiro</option>
          </select>
        </div>
      </div>

      <ListGames
        key={`${list.list_id}-${debouncedSearch}-${order}`}
        listId={list.list_id}
        search={debouncedSearch}
        order={order}
        canRemove={canManageGames}
      />
    </div>
  );
}

function ListGames({ listId, search, order, canRemove }) {
  const query = useGetListGames(listId, {
    pageSize: PAGE_SIZE,
    search: search || null,
    order,
  });

  const pagination = useCursorPagination(query, PAGE_SIZE);

  const remove = useRemoveGameFromList(listId);

  function handleRemove(game) {
    if (!canRemove || remove.isPending) return;

    if (window.confirm(`Remover ${game.title} da lista?`)) {
      remove.mutate(game.game_id);
    }
  }

  if (query.isLoading) {
    return (
      <p className="text-center text-zinc-400 py-12">Carregando jogos...</p>
    );
  }

  if (query.isError && !query.data) {
    return (
      <p role="alert" className="text-red-400">
        {getErrorMessage(query.error)}
      </p>
    );
  }

  return (
    <>
      <p className="text-sm text-zinc-400">
        {pagination.total} jogos encontrados
      </p>

      {pagination.items.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-12 text-zinc-500">
          <Gamepad2 size={40} />
          Nenhum jogo encontrado.
        </div>
      )}

      <div
        className="
                grid grid-cols-2 md:grid-cols-3
                lg:grid-cols-4 gap-4 md:gap-6
            "
      >
        {pagination.items.map((game) => (
          <div key={game.game_id} className="relative">
            <Card game={toCardGame(game)} status={false} showStats />

            {canRemove && (
              <button
                type="button"
                title="Remover jogo"
                aria-label={`Remover ${game.title}`}
                disabled={remove.isPending}
                onClick={() => handleRemove(game)}
                className="
                                    absolute top-2 right-2 z-10
                                    p-2 rounded-lg bg-black/80
                                    text-red-400 hover:bg-red-600
                                    hover:text-white transition-colors
                                    cursor-pointer disabled:opacity-50
                                "
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        ))}
      </div>

      {(query.isError || remove.isError) && (
        <p role="alert" className="text-sm text-red-400">
          {getErrorMessage(query.error || remove.error)}
        </p>
      )}

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        onPrevious={pagination.previous}
        onNext={pagination.next}
        canGoNext={pagination.canGoNext}
        loading={pagination.loading}
        busy={query.isFetching}
      />
    </>
  );
}
