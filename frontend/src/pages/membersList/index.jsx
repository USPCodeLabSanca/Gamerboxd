import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown, Search, User } from "lucide-react";

import MemberCard from "../../components/MemberCard";
import { useDebounce } from "../../hooks/useDebounce";
import { useGetUsers } from "../../hooks/useUsers";
import { getErrorMessage } from "../../api/errors";

import { formatNumber } from "../../utils/formatters";
import { getAvatarUrl } from "../../utils/profileImages";

export default function MembersListPage() {
  const location = useLocation();

  const params = new URLSearchParams(location.search);

  return (
    <MembersListContent
      key={location.key}
      initialSearch={params.get("q") ?? ""}
    />
  );
}

function MembersListContent({ initialSearch }) {
  const [search, setSearch] = useState(initialSearch);

  const [sortBy, setSortBy] = useState("!follower_count");

  const debouncedSearch = useDebounce(search);
  const normalizedSearch = debouncedSearch.trim();

  return (
    <div className="min-h-screen bg-linear-to-b from-cinza to-black pt-28 px-4 md:px-10 lg:px-20 pb-12">
      <div className="grid lg:grid-cols-[1fr_320px] gap-12">
        <section>
          <MemberFilters
            search={search}
            setSearch={setSearch}
            sortBy={sortBy}
            setSortBy={setSortBy}
          />

          <MainContent
            key={`${normalizedSearch}-${sortBy}`}
            search={normalizedSearch}
            sortBy={sortBy}
          />
        </section>

        <SidebarPopularMembers />
      </div>
    </div>
  );
}

function MemberFilters({ search, setSearch, sortBy, setSortBy }) {
  return (
    <div className="mb-5">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-zinc-700 pb-3 mb-4">
        <h2 className="text-white text-xl font-semibold tracking-wider">
          Todos os membros
        </h2>

        <div className="relative w-full md:w-auto">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Ordenar membros"
            className="
              w-full md:w-auto
              appearance-none
              bg-zinc-900
              text-white
              px-3 py-2 pr-10
              rounded-md
              border border-zinc-700
              outline-none
              focus:border-roxo
            "
          >
            <option value="!follower_count">Popularidade</option>

            <option value="!review_count">Mais reviews</option>

            <option value="!list_count">Mais listas</option>

            <option value="username">Nome (A - Z)</option>

            <option value="!username">Nome (Z - A)</option>
          </select>

          <ChevronDown
            size={22}
            className="absolute right-3 top-1/2
                       -translate-y-1/2 text-roxo
                       pointer-events-none"
          />
        </div>
      </div>

      <div
        className="
        flex items-center gap-3
        bg-zinc-900
        border border-zinc-700
        rounded-lg px-3 py-2
        focus-within:border-roxo
      "
      >
        <Search size={20} className="text-zinc-400" />

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar membros por username..."
          aria-label="Buscar membros"
          className="w-full bg-transparent text-white outline-none"
        />
      </div>
    </div>
  );
}

function MainContent({ search, sortBy }) {
  const [page, setPage] = useState(1);

  const membersPerPage = 10;

  const {
    data,
    isLoading,
    isError,
    error,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetching,
  } = useGetUsers({
    pageSize: membersPerPage,
    search: search || null,
    order: sortBy,
  });

  const pages = data?.pages ?? [];

  const total = pages[0]?.total ?? 0;

  const totalPages = Math.ceil(total / membersPerPage);

  const currentPage = Math.min(page, Math.max(1, pages.length));

  const paginatedMembers = pages[currentPage - 1]?.content ?? [];

  const canGoNext = currentPage < pages.length || hasNextPage;

  function handlePreviousPage() {
    setPage(Math.max(1, currentPage - 1));
  }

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
      <p className="text-zinc-400 text-center py-10">Carregando membros...</p>
    );
  }

  if (isError && !data) {
    return (
      <p className="text-red-400 text-center py-10">{getErrorMessage(error)}</p>
    );
  }

  return (
    <>
      <p className="text-white/80 text-lg font-semibold mb-4">
        {total} membros encontrados
      </p>

      <div className="flex flex-col">
        {/* Cabeçalho da lista */}
        <div
          className="
          hidden md:flex
          items-center justify-between
          px-2 pb-3
          text-zinc-500 text-xs uppercase
          tracking-wider border-b border-zinc-700
        "
        >
          <div className="flex items-center gap-4">
            <div className="w-12" />
            <span>Nome</span>
          </div>

          <div className="flex text-zinc-500 text-xs">
            <div className="w-24">Reviews</div>

            <div className="w-24">Listas</div>

            <div className="w-24">Seguidores</div>
          </div>
        </div>

        {/* Lista de membros */}
        {paginatedMembers.length === 0 ? (
          <p className="text-zinc-400 text-center py-12">
            Nenhum membro encontrado.
          </p>
        ) : (
          paginatedMembers.map((player) => (
            <MemberCard key={player.user_id} user={player} />
          ))
        )}
      </div>

      {/* Erros durante a paginação */}
      {isError && data && (
        <p className="text-red-400 text-sm mt-4">{getErrorMessage(error)}</p>
      )}

      {/* Paginação */}
      {totalPages > 0 && (
        <div className="flex items-center justify-between mt-8 mb-8">
          <button
            type="button"
            disabled={currentPage === 1 || isFetchingNextPage}
            onClick={handlePreviousPage}
            className="
              px-4 py-2
              bg-zinc-800
              text-white
              rounded-md
              disabled:opacity-50
              disabled:cursor-not-allowed
              hover:bg-zinc-700
              transition-colors
              cursor-pointer
            "
          >
            Anterior
          </button>

          <span className="text-zinc-400 text-sm">
            Página {currentPage} de {totalPages}
          </span>

          <button
            type="button"
            disabled={!canGoNext || isFetching}
            onClick={handleNextPage}
            className="
              px-4 py-2
              bg-zinc-800
              text-white
              rounded-md
              disabled:opacity-50
              disabled:cursor-not-allowed
              hover:bg-zinc-700
              transition-colors
              cursor-pointer
            "
          >
            {isFetchingNextPage ? "Carregando..." : "Próxima"}
          </button>
        </div>
      )}
    </>
  );
}

function SidebarPopularMembers() {
  const { data, isLoading, isError, error } = useGetUsers({
    pageSize: 6,
    order: "!follower_count",
  });

  const popularMembers = data?.pages[0]?.content ?? [];

  return (
    <aside className="h-fit">
      <div className="border-b border-zinc-700 pb-3 mb-5">
        <h3 className="text-white/80 text-lg font-semibold tracking-wider">
          Membros populares
        </h3>
      </div>

      {isLoading ? (
        <p className="text-zinc-400 text-sm">Carregando membros...</p>
      ) : isError ? (
        <p className="text-red-400 text-sm">{getErrorMessage(error)}</p>
      ) : popularMembers.length === 0 ? (
        <p className="text-zinc-400 text-sm">Nenhum membro encontrado.</p>
      ) : (
        <div className="space-y-4">
          {popularMembers.map((member) => (
            <Link
              key={member.user_id}
              to={`/profile/${member.user_id}`}
              className="
                group flex items-center gap-3
                pb-4 border-b border-zinc-800
              "
            >
              <div
                className="
                w-12 h-12 shrink-0 rounded-full
                overflow-hidden bg-white/10
                flex items-center justify-center
                group-hover:ring-2 group-hover:ring-roxo
                transition-all
              "
              >
                {getAvatarUrl(member.pfp) ? (
                  <img
                    src={getAvatarUrl(member.pfp)}
                    alt={member.username}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User size={24} className="text-zinc-400" />
                )}
              </div>

              <div className="min-w-0">
                <h4
                  className="
                  text-white font-medium truncate
                  group-hover:text-roxo transition-colors
                "
                >
                  {member.username}
                </h4>

                <p className="text-zinc-400 text-sm">
                  {formatNumber(member.followers)} seguidores
                  {" • "}
                  {formatNumber(member.reviews)} reviews
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </aside>
  );
}
