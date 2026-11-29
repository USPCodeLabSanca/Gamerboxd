import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Search,
  X,
  User,
  Gamepad2,
  ChevronRight,
  LoaderCircle,
} from "lucide-react";

import { useGames } from "../hooks/useGames";
import { useGetUsers } from "../hooks/useUsers";
import { useDebounce } from "../hooks/useDebounce";
import { getErrorMessage } from "../api/errors";

const RESULT_LIMIT = 5;

export default function GlobalSearch({ onSelect }) {
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const navigate = useNavigate();

  const normalizedSearch = search.trim();
  const debouncedSearch = useDebounce(normalizedSearch, 350);

  const membersOnly = normalizedSearch.startsWith("@");

  const memberSearch = debouncedSearch.replace(/^@/, "").trim();

  const validSearch = membersOnly
    ? normalizedSearch.slice(1).trim().length >= 2
    : normalizedSearch.length >= 2;

  const isDebouncing = normalizedSearch !== debouncedSearch;

  const canSearch = isOpen && validSearch && !isDebouncing;

  // Pesquisa de jogos
  const gamesQuery = useGames({
    search: debouncedSearch,
    pageSize: RESULT_LIMIT,
    detail: false,
    enabled: canSearch && !membersOnly,
  });

  // Pesquisa de membros
  const membersQuery = useGetUsers(
    {
      search: memberSearch,
      pageSize: RESULT_LIMIT,
      order: "username",
    },
    canSearch && memberSearch.length >= 2,
  );

  const games = gamesQuery.data?.games ?? [];

  const members = membersQuery.data?.pages[0]?.content ?? [];

  const gamesUrl = `/games?q=${encodeURIComponent(normalizedSearch)}`;

  const membersUrl = `/members/all?q=${encodeURIComponent(
    normalizedSearch.replace(/^@/, "").trim(),
  )}`;

  function closeSearch() {
    setIsOpen(false);
  }

  function handleSelect() {
    setSearch("");
    setIsOpen(false);
    inputRef.current?.blur();
    onSelect?.();
  }

  function handleClear() {
    setSearch("");
    setIsOpen(true);
    inputRef.current?.focus();
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!validSearch) return;

    navigate(membersOnly ? membersUrl : gamesUrl);

    handleSelect();
  }

  // Fecha ao clicar fora ou pressionar Esc
  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event) {
      if (!containerRef.current?.contains(event.target)) {
        closeSearch();
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        closeSearch();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div
      ref={containerRef}
      className="relative w-full"
      onBlur={(event) => {
        if (
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          closeSearch();
        }
      }}
    >
      {/* Campo de pesquisa */}
      <form
        onSubmit={handleSubmit}
        role="search"
        className={`
                    flex items-center gap-2
                    rounded-full px-3 py-2
                    border bg-black/30
                    transition-colors
                    ${isOpen ? "border-roxo" : "border-white/20"}
                `}
      >
        <Search size={18} className="text-zinc-400 shrink-0" />

        <input
          ref={inputRef}
          type="text"
          value={search}
          autoComplete="off"
          aria-label="Buscar jogos e membros"
          aria-expanded={isOpen && !!normalizedSearch}
          placeholder="Buscar..."
          onFocus={() => setIsOpen(true)}
          onChange={(event) => {
            setSearch(event.target.value);
            setIsOpen(true);
          }}
          className="
                        w-full min-w-0
                        bg-transparent outline-none
                        text-white text-sm
                        placeholder:text-zinc-400
                    "
        />

        {search && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Limpar pesquisa"
            className="
                            shrink-0 text-zinc-400
                            hover:text-white transition-colors
                            cursor-pointer
                        "
          >
            <X size={16} />
          </button>
        )}
      </form>

      {/* Resultados */}
      {isOpen && normalizedSearch && (
        <div
          className="
                    absolute top-full right-0 mt-2
                    w-full lg:w-96
                    max-h-[65vh] overflow-y-auto
                    bg-dark-card border border-white/10
                    rounded-xl shadow-xl
                    custom-scrollbar
                    text-white z-[60]
                "
        >
          {!validSearch ? (
            <p className="p-4 text-xs text-zinc-400">
              Digite pelo menos dois caracteres.
            </p>
          ) : isDebouncing ? (
            <SearchLoading />
          ) : (
            <>
              {/* Jogos */}
              {!membersOnly && (
                <SearchSection
                  title="Jogos"
                  viewAllUrl={gamesUrl}
                  onSelect={handleSelect}
                  isLoading={
                    gamesQuery.isPending || gamesQuery.isPlaceholderData
                  }
                  error={gamesQuery.error}
                  empty={games.length === 0}
                  emptyMessage="Nenhum jogo encontrado."
                >
                  {games.map((game) => (
                    <GameResult
                      key={game.game_id}
                      game={game}
                      onSelect={handleSelect}
                    />
                  ))}
                </SearchSection>
              )}

              {/* Membros */}
              <SearchSection
                title="Membros"
                viewAllUrl={membersUrl}
                onSelect={handleSelect}
                isLoading={membersQuery.isPending}
                error={membersQuery.error}
                empty={members.length === 0}
                emptyMessage="Nenhum membro encontrado."
              >
                {members.map((member) => (
                  <MemberResult
                    key={member.user_id}
                    member={member}
                    onSelect={handleSelect}
                  />
                ))}
              </SearchSection>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function SearchSection({
  title,
  viewAllUrl,
  onSelect,
  isLoading,
  error,
  empty,
  emptyMessage,
  children,
}) {
  return (
    <section
      className="
            p-3 border-b border-white/10
            last:border-b-0
        "
    >
      <header
        className="
                flex items-center justify-between
                gap-2 px-2 mb-2
            "
      >
        <h3
          className="
                    uppercase tracking-wider
                    text-xs font-semibold text-zinc-400
                "
        >
          {title}
        </h3>

        {!isLoading && !error && !empty && (
          <Link
            to={viewAllUrl}
            onClick={onSelect}
            className="
                            text-xs text-roxo
                            hover:underline
                        "
          >
            Ver todos →
          </Link>
        )}
      </header>

      {isLoading ? (
        <SearchLoading />
      ) : error ? (
        <p role="alert" className="text-xs text-red-400 p-2">
          {getErrorMessage(error)}
        </p>
      ) : empty ? (
        <p className="text-xs text-zinc-500 p-2">{emptyMessage}</p>
      ) : (
        <div className="flex flex-col gap-1">{children}</div>
      )}
    </section>
  );
}

function SearchLoading() {
  return (
    <div
      className="
            flex items-center gap-2
            p-3 text-xs text-zinc-400
        "
    >
      <LoaderCircle size={16} className="animate-spin" />
      Buscando...
    </div>
  );
}

function GameResult({ game, onSelect }) {
  return (
    <Link
      to={`/games/${game.game_id}`}
      onClick={onSelect}
      className="
                group flex items-center gap-3
                p-2 rounded-lg
                hover:bg-white/5
                focus-visible:bg-white/5
                focus-visible:outline-roxo
                transition-colors
            "
    >
      <div
        className="
                w-20 aspect-video shrink-0
                rounded-md overflow-hidden
                bg-white/5
                flex items-center justify-center
            "
      >
        {game.picture ? (
          <img
            src={game.picture}
            alt=""
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />
        ) : (
          <Gamepad2 size={24} className="text-zinc-500" />
        )}
      </div>

      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <span
          className="
                    text-sm font-medium truncate
                    group-hover:text-roxo
                    transition-colors
                "
        >
          {game.title}
        </span>

        <span className="text-xs text-zinc-400">
          {game.year ?? "Ano desconhecido"}
        </span>
      </div>

      <ChevronRight
        size={16}
        className="
                    shrink-0 text-zinc-500
                    group-hover:text-roxo
                    transition-colors
                "
      />
    </Link>
  );
}

function MemberResult({ member, onSelect }) {
  return (
    <Link
      to={`/profile/${member.user_id}`}
      onClick={onSelect}
      className="
                group flex items-center gap-3
                p-2 rounded-lg
                hover:bg-white/5
                focus-visible:bg-white/5
                focus-visible:outline-roxo
                transition-colors
            "
    >
      <div
        className="
                w-10 h-10 shrink-0
                rounded-full overflow-hidden
                bg-white/5
                flex items-center justify-center
            "
      >
        {member.pfp ? (
          <img
            src={member.pfp}
            alt=""
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />
        ) : (
          <User size={20} className="text-zinc-400" />
        )}
      </div>

      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <span
          className="
                    text-sm font-medium truncate
                    group-hover:text-roxo
                    transition-colors
                "
        >
          @{member.username}
        </span>

        <span className="text-xs text-zinc-400">
          {member.followers ?? 0} seguidores
        </span>
      </div>

      <ChevronRight
        size={16}
        className="
                    shrink-0 text-zinc-500
                    group-hover:text-roxo
                    transition-colors
                "
      />
    </Link>
  );
}
