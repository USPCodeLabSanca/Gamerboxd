import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Bookmark, Gamepad2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { getGames } from "../../services/gameService";

const collections = [
  {
    id: 1,
    title: "Melhores indies que já joguei",
    description: "Jogos que nunca mais existiram outros iguais.",
    games: ["Hollow Knight", "Celeste", "Outer Wilds"],
    rotation: -8,
    position: "top-[4%] left-[2%]",
  },
  {
    id: 2,
    title: "FPS",
    description: "Quer outra?.",
    games: ["DOOM Eternal", "Titanfall 2", "Battlefield 1"],
    rotation: 7,
    position: "top-[33%] right-0",
  },
  {
    id: 3,
    title: "Roguelikes",
    description: "Aqui só tem masoquismo.",
    games: ["Hades", "Dead Cells", "The Binding of Isaac: Rebirth"],
    rotation: -4,
    position: "bottom-[2%] left-[8%]",
  },
];

export default function ListsAbout() {
  const reduced = useReducedMotion();

  return (
    <section
      id="listas"
      className="relative w-full max-w-7xl mx-auto px-8 lg:px-16 py-24 flex flex-col lg:flex-row-reverse items-center gap-16 text-white"
    >
      {/* Texto editorial */}
      <motion.div
        initial={reduced ? false : { opacity: 0, x: -50 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.9, ease: "easeOut" }}
        className="w-full lg:w-[45%] relative z-10"
      >
        <h2 className="text-5xl md:text-6xl xl:text-7xl font-bold tracking-tighter leading-[1.05] mt-8">
          Alguns mundos merecem ser{" "}
          <span className="text-roxo">guardados.</span>
        </h2>

        <p className="text-gray-300 font-bold text-lg leading-relaxed mt-8 max-w-md">
          Dos jogos que marcaram sua infância às aventuras que ainda estão por
          vir. Crie listas, organize suas coleções e descubra os favoritos de
          outros jogadores.
        </p>

        <Link
          to="/lists"
          className="group inline-flex items-center gap-3 mt-10 pb-2 border-b border-white/40 hover:border-roxo hover:text-roxo transition-colors"
        >
          Explore as listas
          <ArrowUpRight
            size={18}
            className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"
          />
        </Link>
      </motion.div>

      {/* Coleções flutuantes */}
      <div className="relative w-full lg:w-[55%] h-[560px] md:h-[620px]">
        {collections.map((collection, index) => (
          <motion.div
            key={collection.id}
            initial={
              reduced
                ? false
                : {
                    opacity: 0,
                    y: 80,
                    rotate: 0,
                  }
            }
            whileInView={{
              opacity: 1,
              y: 0,
              rotate: collection.rotation,
            }}
            whileHover={
              reduced
                ? undefined
                : {
                    rotate: 0,
                    y: -20,
                    scale: 1.06,
                    zIndex: 20,
                  }
            }
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: 0.65,
              delay: reduced ? 0 : index * 0.15,
              ease: "easeOut",
            }}
            className={`absolute w-[85%] md:w-[75%] ${collection.position}`}
            style={{ zIndex: index + 1 }}
          >
            <CollectionCard collection={collection} />
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function CollectionCard({ collection }) {
  return (
    <article className="bg-dark-card/95 backdrop-blur-lg p-4 rounded-xl border border-white/10 shadow-2xl">
      {/* Composição das capas */}
      <div className="flex gap-1 h-24 md:h-32 rounded-lg overflow-hidden">
        {collection.games.map((title) => (
          <GameCover key={title} title={title} />
        ))}
      </div>

      {/* Informações da coleção */}
      <div className="flex items-start justify-between gap-4 mt-4">
        <div className="min-w-0">
          <h3 className="text-base md:text-lg font-semibold">
            {collection.title}
          </h3>

          <p className="text-gray-400 text-xs md:text-sm mt-1">
            {collection.description}
          </p>

          <span className="inline-block text-xs text-gray-500 mt-3">
            {collection.games.length} jogos
          </span>
        </div>

        <Bookmark size={20} className="text-roxo shrink-0" />
      </div>
    </article>
  );
}

function GameCover({ title }) {
  const [failedSrc, setFailedSrc] = useState(null);

  const { data, isPending } = useQuery({
    queryKey: [
      "games",
      {
        search: title,
        page: 1,
        pageSize: 10,
        detail: false,
      },
    ],

    queryFn: ({ signal }) =>
      getGames({
        search: title,
        page: 1,
        pageSize: 10,
        detail: false,
        signal,
      }),

    staleTime: 60 * 60 * 1000,
    gcTime: 60 * 60 * 1000,

    refetchOnWindowFocus: false,
    retry: false,
  });

  const game = data?.games?.find(
    (game) => game.title.trim().toLowerCase() === title.trim().toLowerCase(),
  );

  const picture = game?.picture;

  const src = picture?.startsWith("https://media.rawg.io/")
    ? picture.replace(
        "https://media.rawg.io/",
        `${import.meta.env.BASE_URL}rawg-images/`,
      )
    : picture;

  return (
    <div className="relative flex-1 overflow-hidden bg-zinc-800">
      {isPending ? (
        <div className="absolute inset-0 bg-white/10 animate-pulse" />
      ) : src && failedSrc !== src ? (
        <img
          src={src}
          alt={title}
          title={title}
          loading="lazy"
          onError={() => setFailedSrc(src)}
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <div
          className="absolute inset-0 flex items-center justify-center text-zinc-500"
          title={title}
        >
          <Gamepad2 size={28} />
        </div>
      )}

      <div className="absolute inset-0 bg-linear-to-t from-black/40 to-transparent pointer-events-none" />
    </div>
  );
}
