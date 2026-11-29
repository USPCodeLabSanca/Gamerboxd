import { NavLink, Link, useNavigate, useLocation } from "react-router-dom";
import { Menu, X, User, LogOut, Gamepad2 } from "lucide-react";
import { useState } from "react";
import { useMe, useLogout } from "../hooks/useAuth";
import { useGetUser } from "../hooks/useUsers";
import GlobalSearch from "./GlobalSearch";
import { getErrorMessage } from "../api/errors";

export default function Navbar() {
  const location = useLocation();
  return <Navigation key={location.key} />;
}

function Navigation() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const { data: user, isPending, isError } = useMe();
  const { data: profile } = useGetUser(user?.user_id);
  const logout = useLogout();
  const home = user ? "/feed" : "/";
  const links = [
    { to: home, label: user ? "Início" : "Home" },
    { to: "/games", label: "Jogos" },
    { to: "/lists", label: "Listas" },
    { to: "/members", label: "Membros" },
  ];
  function handleLogout() {
    logout.mutate(undefined, { onSuccess: () => navigate("/", { replace: true }) });
  }
  const navClass = ({isActive}) => `nav-link ${isActive ? "nav-link-active" : ""}`;
  const accountLink = user ? (
    <NavLink to={`/profile/${user.user_id}`} className={navClass}>
      <span className="size-8 shrink-0 rounded-full overflow-hidden bg-white/10 flex items-center justify-center">
        {profile?.pfp ? <img src={profile.pfp} alt="" className="size-full object-cover" /> : <User size={18}/>}
      </span>
      <span>Perfil</span>
    </NavLink>
  ) : !isPending && !isError ? (
    <><Link to="/login" className="btn-secondary">Entrar</Link><Link to="/register" className="btn-primary">Cadastrar</Link></>
  ) : null;
  return <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#101014]/95 backdrop-blur-xl text-white">
    <nav aria-label="Navegação principal" className="site-shell flex min-h-18 items-center justify-between gap-4">
      <Link to={home} aria-label="Gamerboxd — início" className="flex shrink-0 items-center gap-2 font-bold tracking-tight text-lg sm:text-xl">
        <span className="rounded-lg bg-roxo/15 text-roxo p-2"><Gamepad2 size={20}/></span>GAMERBOXD
      </Link>
      <div className="hidden xl:flex items-center gap-4">
        {links.map(({to,label}) => <NavLink key={to} to={to} end={to === "/" || to === "/feed"} className={navClass}>{label}</NavLink>)}
      </div>
      <div className="hidden xl:block min-w-0 w-40 2xl:w-56"><GlobalSearch /></div>
      <div className="hidden xl:flex shrink-0 items-center gap-2">
        {accountLink}
        {user && <button type="button" aria-label="Sair" title="Sair" disabled={logout.isPending} onClick={handleLogout} className="btn-secondary"><LogOut size={18}/></button>}
      </div>
      <button type="button" aria-label={menuOpen ? "Fechar menu" : "Abrir menu"} aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen(v=>!v)} className="btn-secondary xl:hidden">
        {menuOpen ? <X size={22}/> : <Menu size={22}/>}
      </button>
    </nav>
    {menuOpen && <div id="mobile-navigation" className="site-shell xl:hidden flex flex-col gap-4 pb-5">
      <div className="relative z-20"><GlobalSearch onSelect={() => setMenuOpen(false)} /></div>
      <div className="grid grid-cols-2 gap-2">
        {links.map(({to,label}) => <NavLink key={to} to={to} end={to === "/" || to === "/feed"} className={navClass}>{label}</NavLink>)}
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
        {accountLink}
        {user && <button type="button" className="btn-secondary" disabled={logout.isPending} onClick={handleLogout}><LogOut size={18}/> Sair</button>}
      </div>
    </div>}
    {(isError || logout.isError) && <p role="alert" className="site-shell py-2 text-xs text-red-300">{logout.isError ? getErrorMessage(logout.error) : "Não foi possível verificar sua sessão."}</p>}
  </header>;
}
