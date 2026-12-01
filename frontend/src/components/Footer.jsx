import { Link } from "react-router-dom";
import { useMe } from "../hooks/useAuth";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const platformLinks = [
  { label: "Catálogo", to: "/games" },
  { label: "Reviews", to: "/reviews" },
  { label: "Listas", to: "/lists" },
  { label: "Membros", to: "/members" },
];

export default function Footer() {
  const { data: me, isPending } = useMe();
  const reduced = useReducedMotion();
  const year = new Date().getFullYear();

  if (isPending) return null;

  const accountLinks = me
    ? [
        { label: "Meu feed", to: "/feed" },
        {
          label: "Meu perfil",
          to: `/profile/${me.user_id}`,
        },
      ]
    : [
        { label: "Criar conta", to: "/register" },
        { label: "Entrar", to: "/login" },
      ];

  return (
    <footer className="w-full bg-black text-white border-t border-white/10">
      {/* Conteúdo principal */}
      <motion.div
        className="
                    max-w-7xl mx-auto
                    px-5 sm:px-8 lg:px-16 py-12
                    grid grid-cols-2 md:grid-cols-4
                    gap-x-6 gap-y-10
                "
        initial={reduced ? false : { opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        viewport={{ once: true }}
      >
        {/* Identidade do projeto */}
        <div className="col-span-2 flex flex-col items-start gap-4">
          <Link
            to={me ? "/feed" : "/"}
            className="font-sans font-bold text-2xl lg:text-4xl hover:text-roxo transition-colors"
          >
            GAMERBOXD
          </Link>

          <p className="text-zinc-400 text-sm leading-relaxed max-w-sm">
            Descubra novos jogos, organize sua coleção, compartilhe suas
            experiências e conecte-se com outros jogadores.
          </p>

          <a
            href="https://github.com/USPCodeLabSanca/Gamerboxd"
            target="_blank"
            rel="noopener noreferrer"
            className="
                            inline-flex items-center gap-2
                            text-sm text-zinc-400
                            hover:text-roxo transition-colors
                        "
          >
            Repositório do projeto
            <ArrowUpRight size={14} />
          </a>
        </div>

        {/* Navegação */}
        <FooterSection title="Explore" links={platformLinks} />

        <FooterSection title="Sua conta" links={accountLinks} />
      </motion.div>

      {/* Barra inferior */}
      <div className="border-t border-white/10 bg-zinc-950/50">
        <div
          className="
                    max-w-7xl mx-auto
                    px-5 sm:px-8 lg:px-16 py-6
                    flex flex-col md:flex-row
                    items-center justify-between gap-4
                    text-center md:text-left
                "
        >
          <p className="text-zinc-500 text-xs">© {year} Gamerboxd</p>

          <p className="text-zinc-400 text-xs">
            Desenvolvido pelo{" "}
            <span className="text-white font-semibold">CodeLab São Carlos</span>{" "}
            · USP
          </p>

          <a
            href="https://rawg.io/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-400 text-xs hover:text-roxo transition-colors"
          >
            Dados de jogos fornecidos pela RAWG
          </a>
        </div>
      </div>
    </footer>
  );
}

function FooterSection({ title, links }) {
  return (
    <nav aria-label={title} className="min-w-0 flex flex-col gap-4">
      <h2 className="text-white font-bold text-xs uppercase tracking-widest">
        {title}
      </h2>

      <ul className="flex flex-col gap-3">
        {links.map(({ label, to }) => (
          <li key={to}>
            <Link
              to={to}
              className="
                                inline-block text-zinc-400 text-sm
                                hover:text-roxo transition-all
                                duration-200 hover:translate-x-1
                            "
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
