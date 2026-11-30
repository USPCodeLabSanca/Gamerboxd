
import {
  Star,
  MessageSquare,
  Trophy,
  Heart,
  Clock,
  CheckCircle2,
  UserRound,
  StarHalf,
  Gamepad2
} from "lucide-react";

import { motion, useReducedMotion } from "framer-motion";

const features = [
  {
    id: 1,
    title: "Dê sua nota",
    text: "Avalie os jogos que você jogou e registre o quanto cada experiência significou para você.",
    icon: Gamepad2,
    preview: RatingPreview,
  },
  {
    id: 2,
    title: "Conte sua história",
    text: "Escreva suas próprias reviews, compartilhe suas opiniões e descubra diferentes perspectivas sobre seus jogos favoritos.",
    icon: MessageSquare,
    preview: ReviewPreview,
  },
  {
    id: 3,
    title: "Registre suas conquistas",
    text: "Marque os jogos que completou, favorite aqueles que mais gostou e registre o tempo dedicado a cada aventura.",
    icon: Trophy,
    preview: ProgressPreview,
  },
];

export default function ReviewsAbout() {
  const reducedMotion = useReducedMotion();

  return (
    <section
      id="reviews"
      className="relative w-full text-white px-6 py-16 flex flex-col items-center text-center"
    >
      {/* Cabeçalho */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="max-w-4xl mb-16"
      >
        <span className="text-roxo font-bold tracking-widest uppercase text-sm">
          Como esse jogou mudou a sua vida?
        </span>

        <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold mt-4">
          Nunca foi e nunca será só um jogo
        </h2>

        <p className="text-gray-300 font-bold text-base md:text-lg mt-6">
          Registre suas experiências e compartilhe o que
          cada jogo significou para você.
        </p>
      </motion.div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl w-full">
        {features.map((feature, index) => (
          <motion.div
            key={feature.id}
            initial={
              reducedMotion
                ? false
                : { opacity: 0, y: 60 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.7,
              delay: reducedMotion ? 0 : index * 0.18,
              ease: "easeOut",
            }}
            className="h-full font-semibold"
          >
            <FeatureCard data={feature} />
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function FeatureCard({ data }) {
  const Icon = data.icon;
  const Preview = data.preview;

  return (
    <div className="group h-full flex flex-col items-center rounded-2xl bg-dark-card/80 backdrop-blur-lg border border-white/10 hover:border-roxo/60 transition-colors duration-300 p-6 lg:p-8">

      {/* Ícone */}
      <div className="w-16 h-16 bg-roxo/10 text-roxo rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
        <Icon size={30} />
      </div>

      {/* Descrição */}
      <h3 className="text-xl font-bold mb-4">
        {data.title}
      </h3>

      <p className="text-gray-300 text-sm leading-relaxed mb-8">
        {data.text}
      </p>

      {/* Demonstração da funcionalidade */}
      <div className="w-full mt-auto">
        <Preview />
      </div>
    </div>
  );
}

function RatingPreview() {
  return (
    <div className="bg-black/30 rounded-xl border border-white/5 p-6 min-h-44 flex flex-col items-center justify-center">

      <span className="text-gray-400 text-xs uppercase tracking-widest">
        Sua avaliação
      </span>

      <div className="text-4xl font-bold mt-3">
        4.0
        <span className="text-gray-500 text-xl"> / 5</span>
      </div>

      <div className="flex items-center gap-1 mt-4 text-roxo">
        {Array.from({ length: 4 }, (_, index) => (
          <Gamepad2
            key={index}
            size={24}
            fill="currentColor"
          />
        ))}
      </div>

    </div>
  );
}

function ReviewPreview() {
  return (
    <div className="bg-black/30 rounded-xl border border-white/5 p-5 min-h-44 text-left">

      <div className="flex items-center gap-3">
        <div className="w-10 h-10 shrink-0 bg-roxo/20 text-roxo rounded-full flex items-center justify-center">
          <UserRound size={20} />
        </div>

        <div>
          <p className="font-semibold text-sm">
            Minha review
          </p>

          <div className="flex gap-1 text-roxo mt-1">
            {Array.from({ length: 5 }, (_, index) => (
              <Star
                key={index}
                size={12}
                fill="currentColor"
              />
            ))}
          </div>
        </div>
      </div>

      <p className="text-gray-300 text-xs leading-relaxed mt-5 italic">
        "Uma experiência que eu gostaria de viver pela
        primeira vez novamente."
      </p>

      <div className="flex items-center gap-2 mt-4 text-gray-400 text-xs">
        <Heart size={14} />
        <span>24 curtidas</span>
      </div>

    </div>
  );
}

function ProgressPreview() {
  return (
    <div className="bg-black/30 rounded-xl border border-white/5 p-5 min-h-44 flex flex-col justify-center gap-4 text-left">

      <div className="flex items-center gap-3">
        <CheckCircle2 size={20} className="text-green-400" />
        <span className="text-sm">Jogo completado</span>
      </div>

      <div className="flex items-center gap-3">
        <Heart
          size={20}
          className="text-red-400"
          fill="currentColor"
        />
        <span className="text-sm">Jogo favoritado</span>
      </div>

      <div className="flex items-center gap-3">
        <Clock size={20} className="text-roxo" />
        <span className="text-sm">48 horas jogadas</span>
      </div>

    </div>
  );
}
