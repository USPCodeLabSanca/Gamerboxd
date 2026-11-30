import { Navigate, Outlet } from "react-router-dom";
import { useMe } from "../hooks/useAuth";

export default function GuestRoute() {
  const { data: user, isPending, isError, refetch } = useMe();
  if (isPending) return <main className="min-h-screen bg-cinza text-white flex items-center justify-center" role="status">Carregando...</main>;
  if (isError) return <main className="min-h-screen bg-cinza text-white flex flex-col items-center justify-center gap-4 px-6 text-center">
    <p role="alert">Não foi possível verificar sua sessão.</p>
    <button type="button" className="btn-secondary" onClick={() => refetch()}>Tentar novamente</button>
  </main>;
  return user ? <Navigate to="/feed" replace /> : <Outlet />;
}
