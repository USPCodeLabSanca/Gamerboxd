import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useRegister } from "../../hooks/useAuth";
import { getErrorMessage } from "../../api/errors";
import AuthLayout from "../../components/ui/AuthLayout";

export default function Register() {
  const [username,setUsername] = useState("");
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [confirmPassword,setConfirmPassword] = useState("");
  const [agreeToTerms,setAgreeToTerms] = useState(false);
  const [validation,setValidation] = useState("");
  const register = useRegister();
  const navigate = useNavigate();
  function handleSubmit(event) {
    event.preventDefault();
    setValidation("");
    if (password !== confirmPassword) { setValidation("As senhas não coincidem."); return; }
    register.mutate({username,email,password}, {onSuccess: () => navigate("/feed",{replace:true})});
  }
  return <AuthLayout image="/eldenring.jpg" title="Crie sua conta" subtitle="Sua próxima aventura começa aqui.">
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <label className="form-label">E-mail<input className="input-field w-full" name="email" type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required /></label>
      <label className="form-label">Nome de usuário<input className="input-field w-full" name="username" autoComplete="username" value={username} onChange={e=>setUsername(e.target.value)} required /></label>
      <label className="form-label">Senha<input className="input-field w-full" name="password" type="password" autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)} required /></label>
      <label className="form-label">Confirmar senha<input className="input-field w-full" name="confirmPassword" type="password" autoComplete="new-password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} required /></label>
      <label className="flex items-start gap-3 text-xs text-zinc-300 cursor-pointer"><input className="mt-0.5 size-4 shrink-0 accent-roxo" type="checkbox" name="agreeToTerms" checked={agreeToTerms} onChange={e=>setAgreeToTerms(e.target.checked)} required />Concordo com os Termos de Serviço e Política de Privacidade.</label>
      {(validation || register.isError) && <p role="alert" className="form-error">{validation || getErrorMessage(register.error)}</p>}
      <button className="btn-primary w-full" type="submit" disabled={register.isPending}>{register.isPending ? "Cadastrando..." : "Criar conta"}</button>
    </form>
    <p className="mt-6 text-sm text-zinc-400">Já possui uma conta? <Link to="/login" className="section-link">Entrar</Link></p>
  </AuthLayout>;
}
