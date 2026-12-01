import { motion, useTransform, useScroll } from "framer-motion";
import FlexCarousel from "../../components/Bits/FlexCarousel";
import { useRef } from "react";
import Card from "../../components/gameCard";
import { useGames } from "../../hooks/useGames";
import { getErrorMessage } from "../../api/errors";

export default function Catalogo() {
  const {
    data: fewGames,
    isPending,
    isError,
    error,
  } = useGames({ pageSize: 10 });
  const catalogGames = fewGames?.games ?? [];

  const items = catalogGames
    .filter((game) => typeof game.picture === "string" && game.picture.startsWith("https://media.rawg.io/"))
    .map((game) => ({
      src: game.picture.replace(
        "https://media.rawg.io/",
        `${import.meta.env.BASE_URL}rawg-images/`
      ),
      alt: game.title,
    }));

  if (isPending)
    return <p className="text-white text-2xl font-semibold">Carregando</p>;

  if (isError)
    return (
      <p className="text-red-400 font-semibold text-2xl">
        {getErrorMessage(error)}
      </p>
    );

  if (!items.length) return <p className="text-white text-center">Nenhum jogo disponível.</p>;

  return (
    <>
      <div className="w-screen h-150">
        <FlexCarousel
          items={items}
          preset="liquid"
          intro="rise"
          cardHeight={0.71}
          gap={22}
          squeeze={0.23}
          focusOnClick={false}
          captions
          fit="landscape"
          radius={0}
          lensWidth={1.06}
          lensHeight={1.18}
          tilt={62}
          roundness={0.26}
          bend={0.11}
          reach={0.38}
          curl="twist"
          dispersion={0.77}
          liquid={0}
          followCursor={false}
          autoplay={false}
          interval={4}
          captureWheel={false}
        />
      </div>
    </>
  );
}

const HorizontalScrollCarousel = () => {
  const targetRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start start", "end end"],
  });

  // 1. Animação do Carrossel (Move constantemente de 1% a -95%)
  const xCards = useTransform(scrollYProgress, [0, 1], ["1%", "-100%"]);

  // 2. Animação do Texto Superior (Fica parado até 75% do scroll, depois sai pela esquerda)
  const xTextoCima = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    ["0vw", "0vw", "-100vw"],
  );

  // 3. Animação do Texto Inferior (Escondido na direita até 75%, depois entra na tela)
  const xTextoBaixo = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    ["100vw", "0vw", "0vw"],
  );

  return (
    <section
      ref={targetRef}
      className="relative h-[300vh] bg-linear-to-b from-black to-cinza"
    >
      {/* O container sticky segura TUDO na tela (textos e carrossel) */}
      <div className="sticky top-0 flex h-screen flex-col items-start justify-center overflow-hidden">
        {/* TEXTO 1 (Superior) */}
        <motion.h1
          style={{ x: xTextoCima }}
          className="absolute top-32 left-10 md:left-40 md:top-16 text-white font-bold text-3xl md:text-5xl z-20"
        >
          Um catálogo com os jogos mais amados pela comunidade
        </motion.h1>

        {/* CARROSSEL */}
        <motion.div
          style={{ x: xCards }}
          className="flex gap-8 h-6/12 relative z-10 pl-10 md:pl-40"
        >
          {cards.map((card) => {
            return (
              <Card
                game={card}
                status={false}
                key={card.id}
                className="w-48 md:w-64 shrink-0"
              />
            );
          })}
        </motion.div>

        {/* TEXTO 2 (Inferior) */}
        <motion.h1
          style={{ x: xTextoBaixo }}
          className="absolute bottom-32 left-10 md:left-40 text-white font-bold text-3xl md:text-5xl z-20"
        >
          Para você interagir e compartilhar
        </motion.h1>
      </div>
    </section>
  );
};
