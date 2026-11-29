import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

export default function SectionHeader({ title, description, to, actionLabel = "Ver todos", children }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
      <div className="min-w-0">
        <h2 className="section-title">{title}</h2>
        {description && <p className="mt-1 text-sm text-zinc-400">{description}</p>}
      </div>
      {to && <Link to={to} className="section-link">{actionLabel}<ChevronRight size={16} /></Link>}
      {children}
    </header>
  );
}
