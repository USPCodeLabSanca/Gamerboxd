import { Gamepad2 } from "lucide-react";

export default function OverlappingCovers({
  games = [],
  fallback = null,
  isLoading = false,
}) {
  const visibleGames = games.slice(0, 4);

  if (isLoading && visibleGames.length === 0) {
    return (
      <div
        className="
                w-48 h-24 rounded-lg
                bg-white/5 animate-pulse
            "
      />
    );
  }

  if (visibleGames.length === 0) {
    return (
      <div
        className="
                w-48 h-24 rounded-lg overflow-hidden
                bg-white/5 border border-white/10
                flex items-center justify-center
            "
      >
        {fallback ? (
          <img
            src={fallback}
            alt="Capa da lista"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />
        ) : (
          <Gamepad2 size={32} className="text-zinc-500" />
        )}
      </div>
    );
  }

  return (
    <div
      className="
            relative w-48 h-24 shrink-0
            flex items-center
        "
    >
      {visibleGames.map((game, index) => (
        <div
          key={game.game_id}
          title={game.title}
          className="
                        absolute w-28 aspect-video
                        rounded-lg overflow-hidden
                        border border-zinc-600
                        bg-zinc-800 shadow-lg
                        transition-transform duration-300
                        hover:-translate-y-2
                    "
          style={{
            left: index * 24,
            top: 8 + index * 4,
            zIndex: visibleGames.length - index,
          }}
        >
          {game.picture ? (
            <img
              src={game.picture}
              alt={game.title}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
          ) : (
            <div
              className="
                            w-full h-full flex
                            items-center justify-center
                        "
            >
              <Gamepad2 size={24} className="text-zinc-500" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
