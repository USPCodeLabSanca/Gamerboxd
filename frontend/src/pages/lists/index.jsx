import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Plus, Users } from "lucide-react";

import ListCard from "../../components/ListCard";
import Pagination from "../../components/Pagination";

import EditListModal from "../profile/Components/EditListModal";

import { useGetCreatedLists, useGetSavedLists, useSearchLists } from "../../hooks/useLists";

import { useMe } from "../../hooks/useAuth";
import { useDebounce } from "../../hooks/useDebounce";
import { useCursorPagination } from "../../hooks/useCursorPagination";
import { getErrorMessage } from "../../api/errors";

const PAGE_SIZE = 10;

const TABS = [
  { id: "comunidade", label: "Comunidade" },
  { id: "minhas", label: "Minhas listas" },
  { id: "salvas", label: "Salvas" },
];

export default function Lists() {
  const location = useLocation();
  return <ListsPage key={location.search} initialSearch={new URLSearchParams(location.search).get("q") ?? ""} />;
}

function ListsPage({ initialSearch }) {
  const { data: me, isLoading: authLoading } = useMe();

  const [selectedTab, setTab] = useState("comunidade");
  const tab = me ? selectedTab : "comunidade";
  const [search, setSearch] = useState(initialSearch);
  const [order, setOrder] = useState("!save_count");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const debouncedSearch = useDebounce(search.trim());

  function openModal(listId = null) {
    setEditingId(listId);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingId(null);
  }

  if (authLoading) {
    return (
      <div className="page-container">
        <p className="text-center text-zinc-400 py-16">Carregando...</p>
      </div>
    );
  }


  return (
    <div className="page-container">
      <main className="page-content flex flex-col gap-8">
        {/* Modal de criação e edição */}
        {me && modalOpen && <EditListModal listId={editingId} onClose={closeModal} />}

        {/* Cabeçalho da página */}
        <header
          className="
                    flex flex-wrap items-center
                    justify-between gap-4
                "
        >
          <div>
            <h1 className="page-title">Listas</h1>

            <p className="text-sm text-zinc-400 mt-2">
              Organize suas coleções e descubra novas listas.
            </p>
          </div>

          {me ? <button type="button" className="btn-primary" onClick={() => openModal()}><Plus size={18} /> Nova lista</button> : <Link to="/login" className="btn-primary">Entre para criar listas</Link>}
        </header>

        {/* Abas, pesquisa e ordenação */}
        <div
          className="
                    flex flex-wrap justify-between
                    items-center gap-4
                    border-b border-white/10 pb-4
                "
        >
          {/* Abas */}
          <div className="flex flex-wrap gap-2">
            {TABS.filter((item) => me || item.id === "comunidade").map((item) => (
              <button
                type="button"
                key={item.id}
                aria-pressed={tab === item.id}
                onClick={() => { setTab(item.id); setOrder(item.id === "comunidade" ? "!save_count" : "!created_at"); }}
                className={tab === item.id ? "btn-primary" : "btn-secondary"}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Filtros */}
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              className="input-field"
              aria-label="Buscar listas"
              placeholder="Buscar listas..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              className="input-field bg-dark-card"
              aria-label="Ordenar listas"
              value={order}
              onChange={(e) => setOrder(e.target.value)}
            >
              {tab === "comunidade" && <option value="!save_count">Mais salvas</option>}
              <option value="!created_at">Mais recentes</option>

              <option value="created_at">Mais antigas</option>

              <option value="name">Nome (A-Z)</option>

              <option value="!name">Nome (Z-A)</option>
            </select>
          </div>
        </div>

        {/* Conteúdo da aba selecionada */}
        <ListsContent
          key={`${me?.user_id}-${tab}-${debouncedSearch}-${order}`}
          tab={tab}
          userId={me?.user_id}
          search={debouncedSearch}
          order={order}
          onEdit={openModal}
          onCreate={() => openModal()}
        />

        {/* Descobrir listas de outros usuários */}
        <section
          className="
                    flex flex-col sm:flex-row
                    items-center justify-between gap-4
                    bg-dark-card border border-white/10
                    rounded-xl p-6
                "
        >
          <div className="flex items-center gap-4">
            <div
              className="
                            hidden sm:flex shrink-0
                            items-center justify-center
                            w-12 h-12 rounded-full
                            border-2 border-roxo
                            text-roxo
                        "
            >
              <Users size={24} />
            </div>

            <div className="flex flex-col gap-2">
              <h2 className="section-title">Descubra novas coleções</h2>

              <p className="text-sm text-zinc-400">
                Visite os perfis de outros membros para ver suas listas de
                jogos.
              </p>
            </div>
          </div>

          <Link to="/members" className="btn-secondary shrink-0">
            Explorar membros →
          </Link>
        </section>
      </main>
    </div>
  );
}

function ListsContent({ tab, userId, search, order, onEdit, onCreate }) {
  const filters = {
    pageSize: PAGE_SIZE,
    search: search || null,
    order,
  };

  // Consulta apenas quando a aba Minhas listas estiver ativa.
  const createdQuery = useGetCreatedLists(
    tab === "minhas" ? userId : undefined,
    filters,
  );

  // Consulta apenas quando a aba Salvas estiver ativa.
  const savedQuery = useGetSavedLists(filters, tab === "salvas");

  const communityQuery = useSearchLists(filters, tab === "comunidade");
  const query = tab === "comunidade" ? communityQuery : tab === "minhas" ? createdQuery : savedQuery;

  const pagination = useCursorPagination(query, PAGE_SIZE);

  // Carregamento inicial
  if (query.isLoading) {
    return (
      <p className="text-center text-zinc-400 py-16">Carregando listas...</p>
    );
  }

  // Erro na consulta
  if (query.isError && !query.data) {
    return (
      <div
        className="
                flex flex-col items-center gap-4 py-16
            "
      >
        <p role="alert" className="text-center text-red-400">
          {getErrorMessage(query.error)}
        </p>

        <button
          type="button"
          className="btn-secondary"
          onClick={() => query.refetch()}
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Quantidade de resultados */}
      <p className="text-sm text-zinc-400">
        {pagination.total === 1
          ? "1 lista encontrada"
          : `${pagination.total} listas encontradas`}
      </p>

      {/* Grid de listas */}
      <div
        className="
                grid grid-cols-1
                lg:grid-cols-2 gap-4
            "
      >
        {pagination.items.map((list) => (
          <ListCard
            key={list.list_id}
            list={list}
            loadPreview={tab !== "comunidade"}
            fromSaved={tab === "salvas"}
            onEdit={onEdit}
          />
        ))}
      </div>

      {/* Estado vazio */}
      {pagination.items.length === 0 && !query.isError && (
        <div
          className="
                    flex flex-col items-center
                    justify-center gap-4 py-16
                    text-center
                "
        >
          <p className="text-zinc-400 text-sm">
            {search
              ? "Nenhuma lista corresponde à sua pesquisa."
              : tab === "minhas"
                ? "Você ainda não criou nenhuma lista."
                : tab === "salvas" ? "Você ainda não salvou nenhuma lista." : "Nenhuma lista da comunidade disponível."}
          </p>

          {!search && tab === "minhas" && (
            <button type="button" className="btn-primary" onClick={onCreate}>
              <Plus size={18} />
              Criar lista
            </button>
          )}

          {!search && tab === "salvas" && (
            <Link to="/members" className="btn-secondary">
              Explorar membros
            </Link>
          )}
        </div>
      )}

      {/* Erros durante a paginação */}
      {query.isError && query.data && (
        <p role="alert" className="text-sm text-red-400">
          {getErrorMessage(query.error)}
        </p>
      )}

      {/* Paginação */}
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
