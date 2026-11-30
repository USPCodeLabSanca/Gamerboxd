import { Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useLogin } from "../../hooks/useAuth";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getErrorMessage } from "../../api/errors";

export default function Login() {
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const login = useLogin();
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();
    
    login.mutate({emailOrUsername, password}, {
      onSuccess: () => {
        navigate("/feed", { replace: true });
      }
    })
  }

  function handleVisionToggle() {
    setShowPassword((prev) => !prev);
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen md:h-screen w-full md:overflow-hidden">
      
      {/* Imagem (Some no celular, aparece no PC) */}
      <div className="hidden md:block md:h-full md:w-1/2 bg-black shrink-0 shadow-inner relative">
        <img
          src={`${import.meta.env.BASE_URL}gta-vi.jpg`}
          alt="GTA VI"
          className="w-full h-full object-cover object-top block shadow-[inset_0_0_50px_rgba(0,0,0,0.5)]"
        />
        <div className="absolute w-full inset-0 shadow-[0_20px_20px_rgba(0,0,0,0.5)] pointer-events-none"></div>
      </div>

      {/* Formulário */}
      <div className="w-full md:w-1/2 grow bg-cinza flex flex-col justify-center items-center p-8 py-12 md:py-8 overflow-x-hidden">
        <div className="w-full max-w-md">
          {/* text-4xl no celular, text-6xl no PC. Margem menor no mobile */}
          <h1 className="text-4xl md:text-6xl text-start mb-12 md:mb-24 font-sans text-white truncate">
            GAMERBOXD
          </h1>

          <h2 className="text-roxo text-3xl md:text-4xl text-start mb-1">Log In</h2>
          <p className="text-xs sm:text-sm text-white mb-5 mt-2">
            Não possui uma conta?{" "}
            <Link to="/register" className="text-roxo font-medium hover:underline">
              Cadastre-se aqui
            </Link>
          </p>


          <form 
            onSubmit = {handleSubmit}
            className="flex flex-col gap-5">
            <div>
              <input
                name="emailOrUsername"
                type="text"
                placeholder="E-mail ou nome de usuário"
                value={emailOrUsername}
                onChange={(e) => setEmailOrUsername(e.target.value)}
                required
                className="w-full border-b border-gray-300 py-2 outline-none text-white placeholder-gray-400 bg-transparent focus:border-[#8b7df0] transition-colors"
              />
            </div>

            <div className="relative">
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full border-b border-gray-300 py-2 outline-none text-white placeholder-gray-400 bg-transparent focus:border-roxo transition-colors"
              />
              <button
                type="button"
                onClick={handleVisionToggle}
                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                className="absolute top-1/2 -translate-y-1/2 right-2 text-roxo cursor-pointer"
              >
                {showPassword ? <EyeOff size={20}/> : <Eye size={20} />}
              </button>
            </div>

            <button
              type="submit"
              disabled={login.isPending}
              className="bg-roxo hover:bg-white hover:border hover:border-roxo hover:text-roxo hover:cursor-pointer text-white px-1 py-3 rounded-lg mt-4 mx-auto w-full sm:w-3/5 transition-colors"
            >
              {login.isPending ? "Carregando..." : "Entrar"}
            </button>
          </form>

          {login.isError && errorCardMessage(getErrorMessage(login.error))}

        </div>
      </div>
    </div>
  );
}

function errorCardMessage(error) {

  return (
    <div className="bg-red-100/50 border border-red-300 text-white px-4 py-3 rounded relative mb-4 mt-30" role="alert">
      <strong className="font-bold">Ops!</strong>
      <span className="block sm:inline"> {error}</span>
    </div>
  );
}