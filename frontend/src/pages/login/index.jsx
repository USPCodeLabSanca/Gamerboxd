import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useLogin } from "../../hooks/useAuth";
import { getErrorMessage } from "../../api/errors";
import AuthLayout from "../../components/ui/AuthLayout";

export default function Login() {
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");
  const login = useLogin();
  const navigate = useNavigate();
  function handleSubmit(event) {
    event.preventDefault();
    login.mutate({ emailOrUsername, password }, { onSuccess: () => navigate("/feed", { replace: true }) });
  }
  return <AuthLayout image="/gta-vi.jpg" title="Bem-vindo de volta" subtitle="Entre para continuar sua jornada gamer.">
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <label className="form-label">E-mail ou nome de usuário
        <input className="input-field w-full" name="emailOrUsername" autoComplete="username" value={emailOrUsername} onChange={e => setEmailOrUsername(e.target.value)} required />
      </label>
      <label className="form-label">Senha
        <input className="input-field w-full" type="password" name="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required />
      </label>
      {login.isError && <p role="alert" className="form-error">{getErrorMessage(login.error)}</p>}
      <button type="submit" className="btn-primary w-full" disabled={login.isPending}>{login.isPending ? "Entrando..." : "Entrar"}</button>
    </form>
    <p className="mt-6 text-sm text-zinc-400">Não tem uma conta? <Link to="/register" className="section-link">Cadastre-se</Link></p>
  </AuthLayout>;
}
