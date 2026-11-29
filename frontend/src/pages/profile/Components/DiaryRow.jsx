import { useState } from "react";
import { Link } from "react-router-dom";
import { Heart, Star, MessageSquare, Gamepad2 } from "lucide-react";

export default function DiaryRow({ review }) {
  const [showReview, setShowReview] = useState(false);

  const game = review.game;

  return (
    <div className="border-b border-white/10">
      <div
        className="
                grid
                grid-cols-[36px_minmax(0,1fr)_52px_28px_28px]
                sm:grid-cols-[64px_minmax(0,1fr)_100px_70px_70px]
                items-center gap-2 sm:gap-4
                py-4 px-1 sm:px-3
                hover:bg-white/5 transition-colors
            "
      >
        {/* Dia do mês */}
        <span
          className="
                    text-2xl sm:text-3xl
                    font-light text-zinc-400
                    text-center
                "
        >
          {review.day}
        </span>

        {/* Jogo */}
        <Link
          to={`/games/${game.game_id}`}
          className="group flex items-center gap-3 min-w-0"
        >
          <div
            className="
                        hidden sm:flex w-24 aspect-video
                        shrink-0 rounded-md overflow-hidden
                        bg-zinc-800 items-center justify-center
                    "
          >
            {game.picture ? (
              <img
                src={game.picture}
                loading="lazy"
                decoding="async"
                alt={game.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <Gamepad2 size={22} />
            )}
          </div>

          <div className="min-w-0">
            <h3
              className="
                            text-white font-medium
                            text-sm sm:text-base truncate
                            group-hover:text-purple-400
                            transition-colors
                        "
            >
              {game.title}
            </h3>

            <p className="text-zinc-500 text-xs sm:text-sm">
              {game.year ?? "—"}
            </p>
          </div>
        </Link>

        {/* Nota */}
        <div
          className="
                    flex items-center justify-center gap-1
                    text-purple-400 text-xs sm:text-sm
                "
        >
          <Star size={15} fill="currentColor" />

          {review.rating_num != null
            ? Number(review.rating_num).toFixed(1)
            : "—"}
        </div>

        {/* Curtida */}
        <div className="flex justify-center">
          <Heart
            size={18}
            fill={review.liked ? "currentColor" : "none"}
            className={review.liked ? "text-red-500" : "text-zinc-700"}
            aria-label={
              review.liked ? "Gostou do jogo" : "Sem marcação de curtida"
            }
          />
        </div>

        {/* Review */}
        <div className="flex justify-center">
          {review.rating_text ? (
            <button
              type="button"
              onClick={() => setShowReview((prev) => !prev)}
              title="Visualizar avaliação"
              aria-label="Visualizar avaliação"
              aria-expanded={showReview}
              className="
                                text-zinc-400 hover:text-purple-400
                                transition-colors cursor-pointer
                            "
            >
              <MessageSquare size={18} />
            </button>
          ) : (
            <span className="text-zinc-700">—</span>
          )}
        </div>
      </div>

      {/* Texto expandido da review */}
      {showReview && (
        <div
          className="
                    ml-4 sm:ml-20 mb-4
                    border-l-2 border-roxo
                    bg-white/5 rounded-r-lg p-4
                "
        >
          <p
            className="
                        text-zinc-300 text-sm leading-relaxed
                        whitespace-pre-wrap wrap-break-word
                    "
          >
            {review.rating_text}
          </p>
        </div>
      )}
    </div>
  );
}
