import { CalendarDays } from "lucide-react";

import DiaryRow from "../Components/DiaryRow";
import { useUserReviews } from "../../../hooks/useReviews";
import { groupReviewsByMonth } from "../../../utils/diaryUtils";
import { getErrorMessage } from "../../../api/errors";

export default function Diary({ user }) {
  const {
    data,
    isLoading,
    isError,
    error,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useUserReviews(user.user_id);

  const reviews = data?.pages.flatMap((page) => page.content) ?? [];

  const groups = groupReviewsByMonth(reviews);

  const total = data?.pages[0]?.total ?? 0;

  if (isLoading) {
    return (
      <p className="text-zinc-400 text-center py-16">Carregando diário...</p>
    );
  }

  if (isError && !data) {
    return (
      <p className="text-red-400 text-center py-16">{getErrorMessage(error)}</p>
    );
  }

  return (
    <section className="w-full flex flex-col gap-6">
      {/* Cabeçalho */}
      <div
        className="
                flex items-center justify-between
                border-b border-white/10 pb-4
            "
      >
        <h2
          className="
                    flex items-center gap-3
                    text-xl text-white/80
                "
        >
          <CalendarDays size={22} />
          Diário de jogos
        </h2>

        <span className="text-sm text-zinc-500">{total} registros</span>
      </div>

      {reviews.length === 0 ? (
        <div
          className="
                    flex flex-col items-center
                    gap-3 py-16 text-zinc-500
                "
        >
          <CalendarDays size={40} />

          <p>Nenhum registro no diário.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {groups.map((group) => (
            <div key={group.key}>
              {/* Mês e ano */}
              <div
                className="
                                flex items-center gap-3
                                bg-white/5 rounded-md
                                px-4 py-3 mb-2
                            "
              >
                <CalendarDays size={18} className="text-purple-400" />

                <h3
                  className="
                                    uppercase tracking-wider
                                    text-sm font-medium
                                    text-zinc-300
                                "
                >
                  {group.label}
                </h3>
              </div>

              {/* Cabeçalho das colunas */}
              <div
                className="
                                grid
                                grid-cols-[36px_minmax(0,1fr)_52px_28px_28px]
                                sm:grid-cols-[64px_minmax(0,1fr)_100px_70px_70px]
                                items-center gap-2 sm:gap-4
                                py-2 px-1 sm:px-3
                                text-[10px] uppercase
                                tracking-wider text-zinc-500
                            "
              >
                <span className="text-center">Dia</span>

                <span>Jogo</span>

                <span className="text-center">Nota</span>

                <HeartHeader />

                <span className="text-center">
                  <span className="hidden sm:inline">Review</span>
                  <span className="sm:hidden">Rev.</span>
                </span>
              </div>

              {group.reviews.map((review) => (
                <DiaryRow key={review.review_id} review={review} />
              ))}
            </div>
          ))}
        </div>
      )}

      {isError && data && (
        <p className="text-red-400 text-sm">{getErrorMessage(error)}</p>
      )}

      {hasNextPage && (
        <div className="flex justify-center mt-4">
          <button
            type="button"
            disabled={isFetchingNextPage}
            onClick={() => fetchNextPage()}
            className="
                            px-6 py-3 rounded-full
                            border border-white/15
                            text-sm text-zinc-300
                            hover:bg-roxo hover:text-white
                            transition-colors
                            disabled:opacity-50
                        "
          >
            {isFetchingNextPage
              ? "Carregando..."
              : "Carregar registros anteriores"}
          </button>
        </div>
      )}
    </section>
  );
}

function HeartHeader() {
  return (
    <span className="text-center">
      <span className="hidden sm:inline">Curtiu</span>
      <span className="sm:hidden">♥</span>
    </span>
  );
}
