import complete from "../assets/icons/complete.svg";
import jogou from "../assets/icons/jogou.svg";
import liked from "../assets/icons/liked.svg";
import nota from "../assets/icons/nota.svg";

import { Link } from "react-router-dom";
import { Star, Heart, MessageSquare, Gamepad2 } from "lucide-react";

import { formatNumber } from "../utils/formatters";

const Card = ({ game, status = false, showStats = true, className = "" }) => {
  const iconCss = "w-4 h-4 sm:w-5 sm:h-5";

  return (
    <Link
      to={`/games/${game.id}`}
      className={`
                group flex flex-col min-w-0 h-full
                bg-zinc-900/80
                border border-white/10
                rounded-xl overflow-hidden
                hover:border-roxo/60
                hover:bg-zinc-800/80
                hover:-translate-y-1
                transition-all duration-300
                shadow-2xl
                ${className}
            `}
    >
      {/* Imagem do jogo */}
      <div
        className="
                relative w-full aspect-video
                overflow-hidden bg-zinc-800
            "
      >
        {game.url ? (
          <img
            src={game.url}
            alt={game.title}
            loading="lazy"
            className="
                            w-full h-full object-cover
                            transition-transform duration-500
                            group-hover:scale-105
                        "
          />
        ) : (
          <div
            className="
                        w-full h-full flex
                        items-center justify-center
                        text-zinc-500
                    "
          >
            <Gamepad2 size={40} />
          </div>
        )}

        {/* Gradiente inferior */}
        <div
          className="
                    absolute inset-0
                    bg-linear-to-t from-black/40
                    to-transparent
                    pointer-events-none
                "
        />
      </div>

      {/* Informações do jogo */}
      <div className="flex flex-col flex-1 gap-2 p-3">
        <div className="flex flex-col gap-1">
          <h3
            title={game.title}
            className="
                            text-white font-semibold
                            text-sm sm:text-base
                            truncate
                            group-hover:text-purple-400
                            transition-colors
                        "
          >
            {game.title}
          </h3>

          <span className="text-white/60 font-medium font-sans">
            {game.year ?? "Ano desconhecido"}
          </span>
        </div>

        {/* Estatísticas da comunidade */}
        {showStats && (
          <div
            className="
                        flex flex-wrap items-center
                        justify-between gap-2
                        mt-auto pt-2
                        text-xs text-zinc-400
                    "
          >
            {game.avgNota != null && (
              <div
                title="Avaliação média"
                className="
                                    flex items-center gap-1
                                    text-purple-400
                                    font-semibold
                                "
              >
                <Star size={15} fill="currentColor" />

                {Number(game.avgNota).toFixed(1)}
              </div>
            )}

            <div
              className="
                            flex items-center gap-3 ml-auto
                        "
            >
              {game.totalLikes != null && (
                <div title="Curtidas" className="flex items-center gap-1">
                  <Heart size={15} />

                  {formatNumber(game.totalLikes)}
                </div>
              )}

              {game.totalReviews != null && (
                <div title="Avaliações" className="flex items-center gap-1">
                  <MessageSquare size={15} />

                  {formatNumber(game.totalReviews)}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Status pessoal */}
        {status && (
          <div
            className="
                        flex flex-wrap items-center gap-2
                        border-t border-white/10
                        pt-2 mt-1
                    "
          >
            {game.jogou && (
              <img src={jogou} alt="Jogou" title="Jogou" className={iconCss} />
            )}

            {game.liked && (
              <img
                src={liked}
                alt="Gostou"
                title="Gostou"
                className={iconCss}
              />
            )}

            {game.nota != null && (
              <div
                title={`Avaliação pessoal: ${game.nota}`}
                className="flex items-center"
              >
                {Array.from({
                  length: Math.max(0, Math.min(5, Math.floor(game.nota))),
                }).map((_, index) => (
                  <img key={index} src={nota} alt="" className={iconCss} />
                ))}

                {game.nota % 1 === 0.5 && (
                  <span
                    className="
                                        text-roxo text-xs ml-0.5
                                    "
                  >
                    ½
                  </span>
                )}
              </div>
            )}

            {game.complete && (
              <img
                src={complete}
                alt="Completado"
                title="Completado"
                className={`${iconCss} ml-auto`}
              />
            )}
          </div>
        )}
      </div>
    </Link>
  );
};

export default Card;
