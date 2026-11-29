import { useState } from "react";
import {
  Link,
  useParams,
  useSearchParams,
  useNavigate,
} from "react-router-dom";

import Card from "../../components/gameCard";
import Review from "../../components/gameReview";
import list from "../../assets/icons/lista.svg";
import ReviewModal from "../../components/ReviewModal";

import { useMe } from "../../hooks/useAuth";
import {
  useUserGameReview,
  useReview,
  useEditReview,
} from "../../hooks/useReviews";
import { getErrorMessage } from "../../api/errors";

import { useGame } from "../../hooks/useGames";
import { toCardGame } from "../../services/gameService";

import ListCard from "../../components/ListCard";
import GameListsModal from "../../components/GameListsModal";

import {
  useGetCreatedLists,
  useGameListMemberships,
} from "../../hooks/useLists";

const compact = new Intl.NumberFormat("pt-BR", { notation: "compact" });
const fmt = (n) => compact.format(n ?? 0);

export default function GamePage() {
  const { id } = useParams();
  const { data, isLoading, isError } = useGame(id);
  const game = data ? toCardGame(data) : null;

  const { data: me, isPending: authPending } = useMe();
  const own = useUserGameReview(game);
  const [params, setParams] = useSearchParams();
  const selectedId = params.get("review");
  const selected = useReview(selectedId);
  const ownReview = own.isSuccess
    ? own.data
    : selected.data?.reviewer.user_id === me?.user_id &&
        selected.data?.game.game_id === Number(id)
      ? selected.data
      : own.data;
  const [startCompleted, setStartCompleted] = useState(undefined);
  const [modalOpen, setModalOpen] = useState(false);

  const navigate = useNavigate();
  const [listModalGameId, setListModalGameId] = useState(null);

  const editReview = useEditReview();

  const completePending = editReview.isPending;
  const completeError = editReview.error;

  function handleComplete() {
    if (authPending || completePending || !game) return;

    if (!me) {
      navigate("/login");
      return;
    }

    if (!own.isSuccess || own.isFetching) return;

    const review = own.data;

    editReview.reset();

    // Não possui review: abre o modal.
    if (!review) {
      setStartCompleted(true);
      setModalOpen(true);
      return;
    }

    // Já possui review: altera o status de completado.
    editReview.mutate({
      reviewId: review.review_id,

      review: {
        rating_num: review.rating_num,
        rating_text: review.rating_text,
        liked: review.liked,
        privacy: review.privacy,
        time_played: review.time_played,
        completed: !review.completed,
      },
    });
  }

  if (isLoading)
    return (
      <div className="bg-linear-to-b from-cinza to-black min-h-screen flex items-center justify-center">
        <p className="text-white text-4xl">Carregando...</p>
      </div>
    );

  if (isError || !game)
    return (
      <div className="bg-linear-to-b from-cinza to-black min-h-screen flex items-center justify-center">
        <p className="text-white text-4xl">Jogo não encontrado</p>
      </div>
    );

  return (
    <>
      <ReviewModal
        game={game}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        review={ownReview}
        completed={startCompleted}
        onSaved={(reviewId) => setParams({ review: reviewId })}
      />
      <div className="relative min-h-screen overflow-x-hidden bg-linear-to-b from-cinza to-black">
        <Backdrop src={game.url} />
        <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-20 pt-36 pb-16">
          <GameHero
            game={{
              ...game,
              jogou: !!ownReview,
              liked: ownReview?.liked ?? false,
              complete: ownReview?.completed ?? false,
              nota: ownReview?.rating_num ?? null,
            }}
            onAvaliar={() => {
              setStartCompleted(undefined);
              setModalOpen(true);
            }}
            canReview={
              !!me && own.isSuccess && !own.isFetching && !completePending
            }
            hasReview={!!ownReview}
            completo={ownReview?.completed ?? false}
            onCompleto={handleComplete}
            completePending={completePending}
            canComplete={
              !authPending &&
              (!me || (own.isSuccess && !own.isFetching)) &&
              !completePending
            }
            onAddToList={() => {
              if (authPending) return;

              if (!me) {
                navigate("/login");
                return;
              }

              setListModalGameId(game.id);
            }}
          />

          {completeError && (
            <p role="alert" className="text-sm text-red-400 mt-4">
              {getErrorMessage(completeError)}
            </p>
          )}
          <div className="mt-20 grid grid-cols-1 gap-12 lg:grid-cols-3">
            <div className="mb-10 min-w-0 lg:col-span-2 text-white flex flex-col gap-4">
              <h2 className="border-b border-white py-2">
                {selectedId ? "Review selecionada" : "Sua review"}
              </h2>
              {own.error && (
                <p role="alert">
                  Não foi possível consultar suas reviews.{" "}
                  {getErrorMessage(own.error)}
                </p>
              )}
              {selected.error && (
                <p role="alert">{getErrorMessage(selected.error)}</p>
              )}
              {!me && <Link to="/login">Entre para avaliar este jogo.</Link>}
              {(selected.isLoading || own.isLoading) && (
                <p>Carregando review...</p>
              )}
              {selectedId &&
                selected.data?.game.game_id !== undefined &&
                selected.data.game.game_id !== Number(id) && (
                  <p>Esta review pertence a outro jogo.</p>
                )}
              {selected.data?.game.game_id === Number(id) ? (
                <Review
                  review={selected.data}
                  onDeleted={() => setParams({})}
                />
              ) : (
                !selectedId && own.data && <Review review={own.data} />
              )}
              {me && own.data === null && !selectedId && (
                <p>Você ainda não avaliou este jogo.</p>
              )}
            </div>
            <GameLists
              key={`${me?.user_id}-${game.id}`}
              game={game}
              modalOpen={listModalGameId === game.id}
              onCloseModal={() => setListModalGameId(null)}
            />
          </div>
        </div>
      </div>
    </>
  );
}

function Backdrop({ src }) {
  if (!src) return null;

  const fade = "linear-gradient(to bottom, black 30%, transparent)";

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 h-136 overflow-hidden"
      style={{ maskImage: fade, WebkitMaskImage: fade }}
    >
      <img
        src={src}
        alt=""
        className="h-full w-full scale-100 object-cover object-[center_25%] opacity-40 blur-xs saturate-150"
      />
    </div>
  );
}

function GameHero({
  game,
  onAvaliar,
  canReview,
  hasReview,
  completo,
  onCompleto,
  onAddToList,
  completePending,
  canComplete,
}) {
  const [hovered, setHovered] = useState(null);

  const hoverProps = (name) => ({
    onMouseEnter: () => setHovered(name),
    onMouseLeave: () => setHovered(null),
    onFocus: () => setHovered(name),
    onBlur: () => setHovered(null),
  });

  const fx = (name) => (hovered === name ? "scale-105" : "");

  return (
    <div className="flex flex-col items-center gap-10 md:flex-row md:items-start">
      <div className="w-60 shrink-0">
        <Card game={game} status={hasReview} />
        <div className="mt-3 flex justify-center gap-5 text-xs text-white/70">
          <Counter
            icon={<IconCheck />}
            value={game.totalCompleted}
            label="completaram"
          />
          <Counter
            icon={<IconMessage />}
            value={game.totalReviews}
            label="avaliações"
          />
          <Counter
            icon={<IconHeart />}
            value={game.totalLikes}
            label="curtidas"
          />
        </div>
      </div>

      <div className="flex w-full flex-1 flex-col gap-6 md:pt-24">
        <h1 className="text-3xl font-bold leading-tight text-white md:text-4xl">
          {game.title}
          {game.year && (
            <span className="ml-3 text-xl font-normal text-white/60">
              {game.year}
            </span>
          )}
        </h1>
        <RatingBox game={game} onAvaliar={onAvaliar} canReview={canReview} />
      </div>

      <div className="flex w-full flex-col gap-2 text-sm font-semibold text-white md:w-72 md:shrink-0 md:pt-24">
        <button
          disabled={!canReview}
          onClick={onAvaliar}
          {...hoverProps("avalie")}
          className={`h-11 w-full cursor-pointer rounded-sm bg-roxo/80 shadow-md transition-all duration-200 hover:bg-roxo ${fx("avalie")}`}
        >
          {hasReview ? "EDITAR REVIEW" : "AVALIE"}
        </button>

        <button
          type="button"
          disabled={!canComplete || completePending}
          onClick={onCompleto}
          aria-pressed={completo}
          {...hoverProps("completei")}
          className={`
        group relative flex h-11 w-full
        cursor-pointer items-center justify-center
        overflow-hidden rounded-sm shadow-md
        transition-all duration-200
        disabled:opacity-50
        disabled:cursor-not-allowed

        ${completo ? "bg-amarelo font-bold" : "bg-amarelo/90"}

        ${fx("completei")}
    `}
        >
          {!completo && !completePending && (
            <span
              className="
            absolute inset-0 block h-full w-full
            -translate-x-full -skew-x-12
            bg-linear-to-r from-transparent
            via-white/80 to-transparent
            transition-transform duration-1000
            ease-out group-hover:translate-x-full
        "
            />
          )}

          <span className="relative z-10">
            {completePending
              ? "SALVANDO..."
              : completo
                ? "✓ COMPLETEI"
                : "COMPLETEI"}
          </span>
        </button>
        <button
          type="button"
          onClick={onAddToList}
          {...hoverProps("lista")}
          className={`
        flex h-11 w-full cursor-pointer
        items-center justify-center gap-2
        rounded-sm bg-verde/90 shadow-md
        transition-all duration-200
        hover:bg-verde
        ${fx("lista")}
    `}
        >
          <img src={list} alt="" className="h-5" />
          ADICIONAR À LISTA
        </button>
      </div>
    </div>
  );
}

function RatingBox({ game, onAvaliar, canReview }) {
  const hasRating =
    typeof game.avgNota === "number" && Number.isFinite(game.avgNota);

  return (
    <div className="w-full max-w-md">
      <p className="border-b border-white/30 pb-1 text-sm text-white/60">
        Avaliação média
      </p>

      {hasRating ? (
        <div className="mt-3 flex items-center justify-between">
          <Stars value={game.avgNota} className="text-3xl" />
          <span className="text-4xl font-semibold text-white">
            {game.avgNota.toFixed(1)}
          </span>
        </div>
      ) : (
        <p className="mt-3 text-white/70">
          Ninguém avaliou ainda.{" "}
          <button
            disabled={!canReview}
            onClick={onAvaliar}
            className="cursor-pointer text-turquesa hover:underline"
          >
            Seja o primeiro a avaliar
          </button>
        </p>
      )}
    </div>
  );
}

function Stars({ value = 0, className = "" }) {
  const pct = (Math.max(0, Math.min(5, value)) / 5) * 100;

  return (
    <span
      className={`relative inline-block whitespace-nowrap leading-none tracking-wider ${className}`}
      role="img"
      aria-label={`Nota ${value.toFixed(1)} de 5`}
    >
      <span className="text-white/20">★★★★★</span>
      <span
        className="absolute inset-0 overflow-hidden whitespace-nowrap text-amarelo"
        style={{ width: `${pct}%` }}
      >
        ★★★★★
      </span>
    </span>
  );
}

function Counter({ icon, value, label }) {
  return (
    <span
      className="flex items-center gap-1.5"
      title={`${value ?? 0} ${label}`}
    >
      {icon}
      {fmt(value)}
    </span>
  );
}

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  className: "h-4 w-4",
  "aria-hidden": true,
};

const IconCheck = () => (
  <svg {...iconProps}>
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <path d="m9 11 3 3L22 4" />
  </svg>
);
const IconMessage = () => (
  <svg {...iconProps}>
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);
const IconHeart = () => (
  <svg {...iconProps}>
    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
  </svg>
);

function GameLists({ game, modalOpen, onCloseModal }) {
  const { data: me, isLoading: authLoading } = useMe();

  const query = useGetCreatedLists(me?.user_id, {
    pageSize: 5,
    order: "!created_at",
  });

  const lists = me
    ? (query.data?.pages.flatMap((page) => page.content) ?? [])
    : [];

  const memberships = useGameListMemberships(lists, game);

  const matchingLists = lists.filter(
    (_, index) =>
      memberships[index]?.data === true && !memberships[index]?.isError,
  );

  const checking = memberships.some(
    (membership) => membership.isPending || membership.isFetching,
  );

  const failedChecks = memberships.filter((membership) => membership.isError);

  const busy = query.isFetching || checking;

  return (
    <aside
      className="
            w-full min-w-0 flex flex-col
            gap-4 text-white
        "
    >
      {/* Cabeçalho */}
      <header
        className="
                border-b border-white/20 pb-2
            "
      >
        <h2 className="text-base font-semibold">Suas listas com esse jogo</h2>
      </header>

      {authLoading ? (
        <p className="text-sm text-zinc-400">Carregando...</p>
      ) : !me ? (
        <div
          className="
                    bg-white/5 border border-white/10
                    rounded-xl p-4
                    flex flex-col gap-3
                "
        >
          <p className="text-sm text-zinc-400">
            Entre na sua conta para organizar seus jogos em listas.
          </p>

          <Link to="/login" className="btn-primary">
            Entrar
          </Link>
        </div>
      ) : (
        <>
          {query.isLoading && (
            <p className="text-sm text-zinc-400">Carregando listas...</p>
          )}

          {query.isError && (
            <p role="alert" className="text-sm text-red-400">
              {getErrorMessage(query.error)}
            </p>
          )}

          {/* Listas que possuem o jogo */}
          <div className="flex flex-col gap-3">
            {matchingLists.map((list) => (
              <ListCard key={list.list_id} list={list} compact />
            ))}
          </div>

          {checking && (
            <p className="text-sm text-zinc-400">Verificando suas listas...</p>
          )}

          {!query.isLoading &&
            !query.isError &&
            !checking &&
            matchingLists.length === 0 &&
            failedChecks.length === 0 && (
              <p
                className="
                            text-sm text-zinc-400
                            py-4 text-center
                        "
              >
                {query.hasNextPage
                  ? "O jogo não foi encontrado nas listas verificadas."
                  : "Este jogo ainda não está em nenhuma das suas listas."}
              </p>
            )}

          {/* Erros nas verificações */}
          {failedChecks.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-xs text-red-400">
                Não foi possível verificar todas as listas.
              </p>

              <button
                type="button"
                className="btn-secondary"
                disabled={busy}
                onClick={() => {
                  failedChecks.forEach((membership) => membership.refetch());
                }}
              >
                Tentar novamente
              </button>
            </div>
          )}

          {/* Consultar mais listas */}
          {query.hasNextPage && (
            <button
              type="button"
              className="btn-secondary"
              disabled={busy}
              onClick={() => query.fetchNextPage()}
            >
              {busy ? "Carregando..." : "Verificar mais listas"}
            </button>
          )}

          {query.data && (
            <p className="text-xs text-zinc-500 text-center">
              {lists.length} de {query.data.pages[0].total} listas carregadas
            </p>
          )}

          <Link to="/lists" className="btn-secondary">
            Ver minhas listas
          </Link>
        </>
      )}

      {modalOpen && me && (
        <GameListsModal
          game={game}
          lists={lists}
          memberships={memberships}
          onClose={onCloseModal}
          hasNextPage={query.hasNextPage}
          fetchNextPage={query.fetchNextPage}
          isFetching={busy}
          isLoading={query.isLoading}
          error={query.error}
        />
      )}
    </aside>
  );
}
