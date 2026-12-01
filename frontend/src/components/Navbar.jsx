import { getAvatarUrl } from "../utils/profileImages";
import { NavLink, Link, useNavigate, useLocation } from "react-router-dom";
import { Menu, X, User } from "lucide-react";
import { useState, useRef } from "react";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useMe, useLogout } from "../hooks/useAuth";
import { useGetUser } from "../hooks/useUsers";
import GlobalSearch from "./GlobalSearch";

export default function Navbar() {
  const { scrollY } = useScroll();
  const navigate = useNavigate();
  const location = useLocation();
  const navRef = useRef(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [isHidden, setHidden] = useState(false);

  const [confirmExit, setConfirmExit] = useState(false);

  const { data: user, isLoading, isError } = useMe();
  const isLogged = !!user;

  const { data: profile } = useGetUser(user?.user_id);

  const logout = useLogout();

  function handleLogout() {
    logout.mutate(
      {},
      {
        onSuccess: () => {
          setMenuOpen(false);
          navigate("/", { replace: true });
        },
      },
    );
  }

  useMotionValueEvent(scrollY, "change", (current) => {
    const previous = scrollY.getPrevious() ?? 0;

    const hasFocus = navRef.current?.contains(document.activeElement);

    if (hasFocus || menuOpen) {
      setHidden(false);
      return;
    }

    setHidden(current > previous && current > 10);
  });

  const animatedLink =
    "flex flex-row items-center gap-2 hover:cursor-pointer relative after:content-[''] after:absolute after:left-0 after:-bottom-1 after:h-[2px] after:w-0 after:bg-white after:transition-all after:duration-300 hover:after:w-full hover:text-gray-300 transition-colors";

  const selectedLink =
    "flex flex-row items-center gap-2 hover:cursor-pointer relative after:content-[''] after:absolute after:left-0 after:-bottom-1 after:h-[2px] after:w-full after:bg-roxo ";

  // Configuração dinâmica dos links baseada na autenticação
  const links = [
    !isLoading && { to: isLogged ? "/feed" : "/", label: isLogged ? "Feed" : "Home" },
    { to: "/games", label: "Jogos" },
    { to: "/lists", label: "Listas" },
    { to: "/members", label: "Membros" },
    !isLoading &&
      isLogged && {
        to: `/profile/${user.user_id}`,
        label: "Perfil",
        imagem: true,
        src: getAvatarUrl(profile?.pfp),
      },
    !isLoading && !isLogged && { to: "/login", label: "Login" },
    !isLogged && !isLoading && { to: "/register", label: "Cadastre-se" },
  ].filter(Boolean); // Remove itens nulos ou falsos

  return (
    <motion.nav
      ref={navRef}
      onFocusCapture={() => setHidden(false)}
      animate={{
        y: isHidden && !menuOpen ? "-100%" : "0%",
      }}
      transition={{
        duration: 0.3,
        ease: "easeInOut",
      }}
      className="
        w-full bg-black/50 backdrop-blur-md
        lg:bg-transparent
        lg:opacity-50
        lg:hover:opacity-100
        lg:focus-within:opacity-100
        transition-opacity duration-500
        text-white py-4 px-4 lg:px-20
        flex items-center justify-between
        fixed top-0 z-50
    "
    >
      {/* Logo */}
      <Link
        to={isLogged ? "/feed" : "/"}
        onClick={() => setMenuOpen(false)}
        className="font-sans font-bold text-2xl lg:text-4xl focus-visible:outline-roxo"
      >
        GAMERBOXD
      </Link>

      {/* Links — desktop */}
      <div className="hidden lg:flex gap-6 items-center">
        {links.map(({ to, label, imagem, src }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              isActive ? selectedLink : animatedLink
            }
          >
            {label}
            {imagem && (
              <div className="w-8 h-8 overflow-hidden shrink-0 rounded-full">
                {src ? (
                  <img
                    className="w-full h-full object-cover"
                    src={src}
                    alt=""
                  />
                ) : (
                  <User size={22} />
                )}
              </div>
            )}
          </NavLink>
        ))}
        {isLogged && (
          <button type="button" disabled={logout.isPending} onClick={() => setConfirmExit((prev) => !prev)} className={animatedLink}>
            Sair
          </button>
        )}
      </div>

      {/* Search — desktop */}
      <div className="hidden lg:block w-40 xl:w-56 shrink-0">
        <GlobalSearch key={`desktop-${location.key}`} />
      </div>

      {/* Botão mobile */}
      <button
        className="lg:hidden text-white"
        type="button"
        aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? <X size={28} /> : <Menu size={28} />}
      </button>

      {/* Menu mobile — dropdown */}
      {menuOpen && (
        <div className="absolute top-full left-0 w-full bg-black/90 flex flex-col items-start gap-5 px-6 py-6 lg:hidden">
          <div className="w-full">
            <GlobalSearch
              key={`mobile-${location.key}`}
              onSelect={() => setMenuOpen(false)}
            />
          </div>
          {links.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className="text-white text-lg font-medium hover:text-gray-300 transition-colors"
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </Link>
          ))}
          {isLogged && (
            <button
              type="button"
              disabled={logout.isPending}
              onClick={() => {
                setMenuOpen(false);
                setConfirmExit((prev) => !prev);
              }}
              className="text-white text-lg font-medium hover:text-gray-300 transition-colors"
            >
              Sair
            </button>
          )}
        </div>
      )}

      {(isError || logout.isError) && (
        <div
          role="alert"
          className="absolute top-full left-0 w-full bg-red-500 text-white py-2 px-4 text-center"
        >
          Ocorreu um erro. Tente novamente.
        </div>
      )}

      {confirmExit && (
        <div className="absolute top-full left-0 w-full bg-cinza flex flex-col items-center gap-4 px-6 py-6">
          <p className="text-lg font-semibold">Deseja realmente sair?</p>
          <div className="flex flex-row gap-6">
            <button className="btn-primary" onClick={() => setConfirmExit(false)}>
              Cancelar
            </button>
            <button className="text-white bg-red-500 hover:bg-red-700 font-bold px-8 py-2 rounded-lg transition-colors" 
              onClick={() => {
                setConfirmExit(false);
                handleLogout();
              }}>
              Sair
            </button>
          </div>
        </div>
      )}
    </motion.nav>
  );
}
