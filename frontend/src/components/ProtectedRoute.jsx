import { Outlet, Navigate } from "react-router-dom";
import { useMe } from "../hooks/useAuth";
import PageContainer from "./ui/PageContainer";
import { Loading, ErrorState } from "./ui/States";

export default function ProtectedRoute() {
  const { data: user, isPending, isError, refetch } = useMe();
  if (isPending) return <PageContainer><Loading /></PageContainer>;
  if (isError) return <PageContainer><ErrorState onRetry={refetch}>Não foi possível verificar sua sessão.</ErrorState></PageContainer>;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
