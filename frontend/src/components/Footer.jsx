import { Link } from "react-router-dom";
import { Gamepad2 } from "lucide-react";
import { useMe } from "../hooks/useAuth";

export default function Footer() {
  const { data: me } = useMe();
  const links = [
    ["/games","Catálogo de jogos"], ["/lists","Listas"], ["/members","Membros"],
    ...(me ? [["/feed","Meu início"],[`/profile/${me.user_id}`,"Meu perfil"]] : [["/login","Entrar"],["/register","Criar conta"]])
  ];
  return <footer className="bg-[#101014] border-t border-white/10 text-white">
    <div className="site-shell grid gap-8 py-10 sm:grid-cols-[1fr_auto]">
      <div>
        <Link to={me ? "/feed" : "/"} className="inline-flex items-center gap-2 text-xl font-bold tracking-tight"><Gamepad2 size={24} className="text-roxo"/> GAMERBOXD</Link>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-zinc-400">Sua jornada gamer, suas coleções e uma comunidade para compartilhar o que vale jogar.</p>
      </div>
      <div><h2 className="text-xs font-semibold uppercase tracking-widest text-zinc-400 mb-4">Explore</h2>
        <div className="grid grid-cols-2 gap-x-8 gap-y-3">{links.map(([to,label]) => <Link key={to} to={to} className="text-sm text-zinc-300 hover:text-roxo transition-colors">{label}</Link>)}</div>
      </div>
    </div>
    <div className="border-t border-white/10"><div className="site-shell flex flex-wrap justify-between gap-2 py-5 text-xs text-zinc-500"><p>© {new Date().getFullYear()} Gamerboxd</p><p>Feito para jogadores.</p></div></div>
  </footer>;
}
