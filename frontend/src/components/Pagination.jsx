import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({
  page,
  totalPages,
  onPrevious,
  onNext,
  canGoNext = page < totalPages,
  loading = false,
  busy = loading,
}) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Paginação"
      className="flex items-center justify-center gap-4 py-6"
    >
      <button
        type="button"
        aria-label="Página anterior"
        className="btn-secondary"
        disabled={page <= 1 || busy}
        onClick={onPrevious}
      >
        <ChevronLeft size={18} />
      </button>

      <span className="text-sm text-zinc-400 min-w-28 text-center">
        {loading ? "Carregando..." : `Página ${page} de ${totalPages}`}
      </span>

      <button
        type="button"
        aria-label="Próxima página"
        className="btn-secondary"
        disabled={!canGoNext || busy}
        onClick={onNext}
      >
        <ChevronRight size={18} />
      </button>
    </nav>
  );
}
