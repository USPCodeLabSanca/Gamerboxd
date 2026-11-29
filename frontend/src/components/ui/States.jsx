import { LoaderCircle, Gamepad2, AlertCircle } from "lucide-react";

export function Loading({ children = "Carregando..." }) {
  return <div role="status" className="ui-state"><LoaderCircle size={24} className="animate-spin text-roxo motion-reduce:animate-none" /><p>{children}</p></div>;
}
export function EmptyState({ title = "Nada por aqui ainda", children }) {
  return <div className="ui-state"><Gamepad2 size={28} className="text-zinc-500" /><p className="font-semibold text-white">{title}</p>{children && <div className="max-w-md">{children}</div>}</div>;
}
export function ErrorState({ children = "Não foi possível carregar os dados.", onRetry }) {
  return <div role="alert" className="ui-state"><AlertCircle size={24} className="text-red-400" /><p className="text-red-300">{children}</p>{onRetry && <button type="button" className="btn-secondary" onClick={onRetry}>Tentar novamente</button>}</div>;
}
