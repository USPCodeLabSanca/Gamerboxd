import { getAvatarUrl, getBannerUrl } from "../../utils/profileImages";
import { motion, useReducedMotion } from "framer-motion";
import {
  UserPlus,
  Heart,
  Bookmark,
  MessageSquare,
  ArrowUpRight,
} from "lucide-react";
import { Link } from "react-router-dom";

const activities = [
  {
    id: 1,
    username: "Dnix00",
    avatar: getAvatarUrl("avatar1"),
    action: "Começou a seguir você",
    icon: UserPlus,
    color: "text-blue-400",
    position: "lg:top-[15%] lg:left-0",
  },
  {
    id: 2,
    username: "Gonas69",
    avatar: getAvatarUrl("avatar3"),
    action: "Curtiu sua review",
    icon: Heart,
    color: "text-red-400",
    position: "lg:top-[8%] lg:right-0",
  },
  {
    id: 3,
    username: "FloppyBitu",
    avatar: getAvatarUrl("avatar4"),
    action: "Salvou sua lista",
    icon: Bookmark,
    color: "text-yellow-400",
    position: "lg:bottom-[12%] lg:left-[3%]",
  },
  {
    id: 4,
    username: "Muhprom",
    avatar: getAvatarUrl("avatar2"),
    action: "Publicou uma nova review",
    icon: MessageSquare,
    color: "text-roxo",
    position: "lg:bottom-[5%] lg:right-[2%]",
  },
];

export default function MembersAbout() {
  const reduced = useReducedMotion();

  return (
    <section
      id="comunidade"
      className="relative w-full max-w-7xl mx-auto px-6 lg:px-12 py-20 text-white"
    >
      {/* Cabeçalho */}
      <motion.header
        initial={reduced ? false : { opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.8 }}
        className="text-center"
      >

        <h2 className="text-5xl md:text-7xl font-bold tracking-tighter leading-none mt-7">
          Seu próximo duo
          <br />
          pode estar <span className="text-roxo">aqui.</span>
        </h2>
      </motion.header>

      {/* Rede de jogadores */}
      <div className="relative w-full max-w-5xl mx-auto mt-16 flex flex-col lg:block lg:h-[440px]">
        <Connections />

        {/* Perfil central */}
        <motion.div
          initial={reduced ? false : { opacity: 0, scale: 0.85 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          className="relative z-10 w-full max-w-[320px] mx-auto lg:top-12"
        >
          <ProfileCard />
        </motion.div>

        {/* Atividades ao redor do perfil */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap justify-center gap-3 mt-8 lg:contents">
          {activities.map((activity, index) => (
            <motion.div
              key={activity.id}
              initial={
                reduced
                  ? false
                  : {
                      opacity: 0,
                      y: 35,
                      scale: 0.9,
                    }
              }
              whileInView={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              whileHover={reduced ? undefined : { y: -8 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.6,
                delay: reduced ? 0 : 0.2 + index * 0.15,
                ease: "easeOut",
              }}
              className={`relative lg:absolute z-20 w-full sm:w-[260px] ${activity.position}`}
            >
              <ActivityCard activity={activity} />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Encerramento */}
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 25 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="text-center mt-12"
      >
        <p className="text-gray-300 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
          Descubra quem compartilha seus gostos, acompanhe as experiências de
          outros jogadores e encontre novas histórias para viver.
        </p>

        <Link
          to="/members"
          className="inline-flex items-center gap-2 mt-8 border-b border-white/40 pb-2 hover:border-roxo hover:text-roxo transition-colors"
        >
          Conheça a comunidade
          <ArrowUpRight size={18} />
        </Link>
      </motion.div>
    </section>
  );
}

function ProfileCard() {
  return (
    <article className="bg-dark-card/95 backdrop-blur-md rounded-xl overflow-hidden border border-white/15 shadow-2xl">
      {/* Banner */}
      <div className="relative w-full h-28">
        <img
          src={getBannerUrl("banner2")}
          alt=""
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover"
        />

        <div className="absolute inset-0 bg-linear-to-t from-black/40 to-transparent" />
      </div>

      <div className="relative px-6 pb-6 text-center">
        <img
          src={getAvatarUrl("avatar2")}
          alt=""
          loading="lazy"
          className="relative w-20 h-20 mx-auto -mt-10 rounded-full object-cover border-4 border-dark-card"
        />

        <h3 className="text-xl font-bold mt-3">BolotaGamer16</h3>

        <p className="text-gray-400 text-sm mt-2">
          Sempre em busca de outro mundo.
        </p>

        <div className="flex justify-center gap-8 mt-6">
          <div>
            <p className="font-bold text-xl">128</p>
            <span className="text-gray-400 text-xs">Seguidores</span>
          </div>

          <div>
            <p className="font-bold text-xl">86</p>
            <span className="text-gray-400 text-xs">Seguindo</span>
          </div>
        </div>

        <div className="w-full bg-roxo/20 text-roxo rounded-lg py-2 mt-6 font-semibold text-sm">
          Perfil de jogador
        </div>
      </div>
    </article>
  );
}

function ActivityCard({ activity }) {
  const Icon = activity.icon;

  return (
    <article className="flex items-center gap-3 bg-dark-card/90 backdrop-blur-lg p-4 rounded-xl border border-white/10 shadow-xl">
      <img
        src={activity.avatar}
        alt=""
        loading="lazy"
        className="w-11 h-11 rounded-full object-cover shrink-0"
      />

      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-sm truncate">{activity.username}</h3>

        <p className="text-gray-400 text-xs mt-1">{activity.action}</p>
      </div>

      <Icon size={19} className={`${activity.color} shrink-0`} />
    </article>
  );
}

/* Linhas conectando os jogadores */

function Connections() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1000 440"
      preserveAspectRatio="none"
      className="hidden lg:block absolute inset-0 w-full h-full pointer-events-none"
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeDasharray="5 8"
        className="text-roxo/60"
      >
        <path d="M 500 200 Q 340 80 130 100" />
        <path d="M 500 200 Q 660 50 870 80" />
        <path d="M 500 220 Q 330 370 150 350" />
        <path d="M 500 220 Q 650 390 860 380" />
      </g>
    </svg>
  );
}
