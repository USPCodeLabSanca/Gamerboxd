import { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import Card from "../../components/gameCard";
import Pagination from "../../components/Pagination";
import PageContainer from "../../components/ui/PageContainer";
import SectionHeader from "../../components/ui/SectionHeader";
import { Loading, EmptyState, ErrorState } from "../../components/ui/States";

import { useGames, useAllGames } from "../../hooks/useGames";
import { toCardGame } from "../../services/gameService";
import { useUserGameReview } from "../../hooks/useReviews";

import { sortGames, inDecade } from "../../utils/gameFilters";

const PAGE_SIZE = 15;

function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);

  return debounced;
}

const FILTERS = [
  {
    key: "year",
    name: "Ano",
    kind: "sort",
    options: [
      { label: "Mais novos", value: "year:desc" },
      { label: "Mais antigos", value: "year:asc" },
    ],
  },
  {
    key: "rating",
    name: "Rating",
    kind: "sort",
    description: "Média das notas de todas as reviews de cada jogo.",
    options: [
      { label: "Melhores primeiro", value: "rating:desc" },
      { label: "Piores primeiro", value: "rating:asc" },
    ],
  },
  {
    key: "likes",
    name: "Curtidas",
    kind: "sort",
    description:
      "Quantidade de pessoas que marcaram que curtiram o jogo nas reviews.",
    options: [{ label: "Mais curtidos primeiro (jogo)", value: "likes:desc" }],
  },
  {
    key: "completed",
    name: "Completados",
    kind: "sort",
    description:
      "Marcações de completado nas reviews de todos os usuários. Não inclui jogos adicionados diretamente às listas.",
    options: [{ label: "Mais completados primeiro", value: "completed:desc" }],
  },
  {
    key: "decade",
    name: "Década",
    kind: "decade",
    options: [
      { label: "Anos 2020", value: 2020 },
      { label: "Anos 2010", value: 2010 },
      { label: "Anos 2000", value: 2000 },
      { label: "Anos 1990", value: 1990 },
      { label: "Anos 80 e antes", value: 1980 },
    ],
  },
];

export default function Games() {
  const location = useLocation();

  const params = new URLSearchParams(location.search);

  return (
    <GamesContent key={location.key} initialSearch={params.get("q") ?? ""} />
  );
}

function GamesContent({ initialSearch }) {
  const [search, setSearch] = useState(initialSearch);

  const [showAll, setShowAll] = useState(false);
  const [sort, setSort] = useState(null);
  const [decade, setDecade] = useState(null);

  const debouncedSearch = useDebounce(search.trim(), 400);
  const searching = debouncedSearch !== "";
  const hasFilter = sort !== null || decade !== null;

  // busca vazia = jogos mais populares
  const popularQuery = useGames({ pageSize: 8, detail: true, enabled: !searching && !hasFilter && !showAll });
  const popular = popularQuery.data;
  const popularGames = (popular?.games ?? []).map(toCardGame);

  const clearFilters = () => {
    setSort(null);
    setDecade(null);
  };

  let content;
  if (hasFilter) {
    content = (
      <FilteredGrid
        key={`${debouncedSearch}|${sort}|${decade}`}
        search={debouncedSearch}
        sort={sort}
        decade={decade}
        onBack={searching ? undefined : clearFilters}
      />
    );
  } else if (searching) {
    content = (
      <GameGrid
        key={debouncedSearch}
        search={debouncedSearch}
        title={`Resultados para "${debouncedSearch}"`}
      />
    );
  } else if (showAll) {
    content = (
      <GameGrid
        key="all"
        title="Todos os jogos"
        onBack={() => setShowAll(false)}
      />
    );
  } else {
    content = (
      <div className="flex flex-col">
        <PopularGames games={popularGames} query={popularQuery} onShowAll={() => setShowAll(true)} />
      </div>
    );
  }

  return (
    <PageContainer contentClassName="flex flex-col gap-6">
      <header><h1 className="page-title">Jogos</h1><p className="mt-2 text-sm text-zinc-400">Descubra novos títulos e acompanhe sua jornada.</p></header>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Filter
          sort={sort}
          decade={decade}
          onSort={setSort}
          onDecade={setDecade}
          onClear={clearFilters}
          hasFilter={hasFilter}
        />
        <Search value={search} onChange={setSearch} />
      </div>

      {content}
    </PageContainer>
  );
}

function Filter({ sort, decade, onSort, onDecade, onClear, hasFilter }) {
  const [open, setOpen] = useState(null);
  const barRef = useRef(null);

  // fecha o menu ao clicar fora ou apertar Esc
  useEffect(() => {
    if (open === null) return;

    const onDown = (e) => {
      if (!barRef.current?.contains(e.target)) setOpen(null);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(null);
    };

    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const selectedOf = (filter) =>
    filter.kind === "decade"
      ? decade
      : sort?.startsWith(`${filter.key}:`)
        ? sort
        : null;

  function pick(filter, value) {
    if (filter.kind === "decade") onDecade(value);
    else onSort(value);
    setOpen(null);
  }

  const item =
    "flex h-full items-center gap-1.5 px-4 py-2 text-xs font-medium uppercase tracking-wider cursor-pointer transition-colors duration-200";
  const itemIdle = "text-white/80 hover:bg-white/10 hover:text-white";
  const itemActive = "bg-roxo font-semibold text-white";

  return (
    <div ref={barRef} className="flex flex-wrap items-center gap-3">
      <span className="text-sm text-white/60">Filtrar por</span>

      <div className="flex flex-wrap items-stretch gap-1 rounded-lg bg-dark-card border border-white/10 p-1">
        {FILTERS.map((filter, i) => {
          const selected = selectedOf(filter);
          const isOpen = open === filter.key;

          return (
            <div key={filter.key} className="relative">
              <button
                className={`${item} ${selected !== null ? itemActive : itemIdle} ${i === 0 ? "rounded-l-md" : ""} ${i === FILTERS.length - 1 ? "rounded-r-md" : ""}`}
                onClick={() => setOpen(isOpen ? null : filter.key)}
                aria-expanded={isOpen}
              >
                {filter.name}
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className={`h-3 w-3 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {isOpen && (
                <ul className="absolute left-0 top-full z-30 mt-1 max-h-64 w-48 max-w-[80vw] overflow-y-auto rounded-lg bg-dark-card py-1 shadow-xl ring-1 ring-white/10 backdrop-blur">
                  {filter.description && (
                    <li className="px-4 py-2 text-sm text-white/60">
                      {filter.description}
                    </li>
                  )}
                  {filter.options.map((o) => {
                    const isSelected = o.value === selected;

                    return (
                      <li key={o.value}>
                        <button
                          className={`flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-2 text-left text-sm transition-colors hover:bg-roxo hover:text-white ${isSelected ? "bg-roxo font-semibold text-white" : "text-white"}`}
                          onClick={() => pick(filter, o.value)}
                        >
                          {o.label}
                          {isSelected && (
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                              className="h-4 w-4"
                            >
                              <path d="M20 6 9 17l-5-5" />
                            </svg>
                          )}
                        </button>
                      </li>
                    );
                  })}

                  {selected !== null && (
                    <li className="mt-1 border-t border-white/15 pt-1">
                      <button
                        className="w-full cursor-pointer px-4 py-2 text-left text-sm text-white/60 transition-colors hover:bg-white/10 hover:text-white"
                        onClick={() => pick(filter, null)}
                      >
                        Limpar
                      </button>
                    </li>
                  )}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      {hasFilter && (
        <button
          onClick={onClear}
          className="flex cursor-pointer items-center gap-1.5 text-base font-medium text-white/80 transition-colors hover:text-white"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="h-4 w-4"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
          Limpar filtros
        </button>
      )}
    </div>
  );
}

function Search({ value, onChange }) {
  return (
    <label className="relative block">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/60"
      >
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>
      <input
        type="text"
        placeholder="Buscar"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Buscar jogos"
        className="input-field w-full sm:w-64 !pl-9"
      />
    </label>
  );
}

function GameCard({ game }) {
  const { data: review } = useUserGameReview(game);

  const cardGame = {
    ...game,
    jogou: !!review,
    liked: review?.liked ?? false,
    complete: review?.completed ?? false,
    nota: review?.rating_num ?? null,
  };

  return <Card game={cardGame} status={!!review} showStats={true} />;
}

function PopularGames({ games, query, onShowAll }) {
  return <section className="flex flex-col gap-4">
    <SectionHeader title="Jogos em destaque"><button type="button" className="btn-secondary" onClick={onShowAll}>Todos os jogos</button></SectionHeader>
    {query.isPending ? <Loading /> : query.isError ? <ErrorState onRetry={query.refetch}/> : !games.length ? <EmptyState title="Nenhum jogo encontrado"/> :
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">{games.map(game => <GameCard key={game.id} game={game}/>)}</div>}
  </section>;
}

function GridView({title,onBack,games,page,totalPages,onPage,isLoading,isError,isFetching=false}) {
  return <section className="flex flex-col gap-4">
    <SectionHeader title={title}>{onBack && <button type="button" className="btn-secondary" onClick={onBack}>← Voltar</button>}</SectionHeader>
    {isLoading ? <Loading/> : isError ? <ErrorState>Erro ao carregar os jogos.</ErrorState> : !games.length ? <EmptyState title="Nenhum jogo encontrado"/> :
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">{games.map(game => <GameCard key={game.id} game={game}/>)}</div>}
    <Pagination page={page} totalPages={totalPages} onPrevious={()=>onPage(page-1)} onNext={()=>onPage(page+1)} loading={isFetching} busy={isFetching}/>
  </section>;
}

function GameGrid({ search = "", title, onBack }) {
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, isFetching } = useGames({
    search,
    page,
    pageSize: PAGE_SIZE,
    detail: true,
  });
  const games = (data?.games ?? []).map(toCardGame);
  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / PAGE_SIZE));

  return (
    <GridView
      title={title}
      onBack={onBack}
      games={games}
      page={page}
      totalPages={totalPages}
      onPage={setPage}
      isLoading={isLoading}
      isError={isError}
      isFetching={isFetching}
    />
  );
}

function activeFilterLabels(sort, decade) {
  return FILTERS.flatMap((f) => {
    const value =
      f.kind === "decade"
        ? decade
        : sort?.startsWith(`${f.key}:`)
          ? sort
          : null;
    if (value === null) return [];

    return [
      { name: f.name, label: f.options.find((o) => o.value === value)?.label },
    ];
  });
}

function ActiveFilters({ sort, decade }) {
  return (
    <span className="flex flex-wrap items-center gap-y-1">
      {activeFilterLabels(sort, decade).map(({ label }, i) => (
        <span
          key={label}
          className={i > 0 ? "ml-4 border-l border-white/20 pl-4" : ""}
        >
          {label}
        </span>
      ))}
    </span>
  );
}

function FilteredGrid({ search, sort, decade, onBack }) {
  const [page, setPage] = useState(1);

  const { data: all = [], isLoading, isError } = useAllGames({ search });

  const filtered = sortGames(
    decade === null ? all : all.filter((g) => inDecade(g, decade)),
    sort,
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const games = filtered
    .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
    .map(toCardGame);

  return (
    <GridView
      title={
        isLoading ? (
          "Carregando todos os resultados para filtrar..."
        ) : isError ? (
          "Não foi possível carregar todos os resultados para filtrar"
        ) : (
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>Jogos ({filtered.length})</span>
            <ActiveFilters sort={sort} decade={decade} />
          </span>
        )
      }
      onBack={onBack}
      games={games}
      page={page}
      totalPages={totalPages}
      onPage={setPage}
      isLoading={isLoading}
      isError={isError}
    />
  );
}
