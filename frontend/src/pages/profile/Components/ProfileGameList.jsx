import Card from "../../../components/gameCard";
import { toCardGame } from "../../../services/gameService";
import { Gamepad2 } from "lucide-react";

export default function ProfileGameList({
  list,
  title,
  emptyMessage,
  onViewAll,
}) {
  if (!list) return null;

  const games = list.games ?? [];

  return (
    <section className="w-full flex flex-col">
      <div
        className="w-full text-white/50 text-xl
                            flex items-center justify-between
                            py-2 mb-4 border-b border-white/10"
      >
        <h2>{title}</h2>
        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="
            text-sm text-zinc-400
            hover:text-purple-400
            transition-colors cursor-pointer
        "
          >
            Ver todos →
          </button>
        )}
      </div>

      {games.length === 0 ? (
        <div
          className="w-full flex flex-col items-center
                                justify-center gap-3 py-12
                                text-zinc-500 rounded-xl
                                border border-dashed border-white/10"
        >
          <Gamepad2 size={36} />

          <p className="text-sm text-center">{emptyMessage}</p>
        </div>
      ) : (
        <div
          className="grid grid-cols-2
                                sm:grid-cols-3 lg:grid-cols-4
                                gap-4 md:gap-6"
        >
          {games.map((game) => (
            <Card key={game.game_id} game={toCardGame(game)} status={true} />
          ))}
        </div>
      )}
    </section>
  );
}
