import { Home, Calendar, TableProperties, Heart, Trophy } from "lucide-react";

const NAV_ITEMS = [
  { id: "home", label: "Início", icon: Home, iconClass: "" },
  { id: "diario", label: "Diário", icon: Calendar, iconClass: "" },
  { id: "listas", label: "Listas", icon: TableProperties, iconClass: "" },
  { id: "curtidos", label: "Curtidos", icon: Heart, iconClass: "text-red-500" },
  { id: "100%", label: "100%", icon: Trophy, iconClass: "text-yellow-500" },
];

export default function ProfileNavBar({ activeTab = "home", onTabChange }) {
  return (
    <nav aria-label="Seções do perfil" className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
      {NAV_ITEMS.map(({ id, label, icon: Icon, iconClass }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onTabChange?.(id)}
            className={`btn-secondary ${
              isActive
                ? "!border-roxo/50 !bg-roxo/15 !text-[#c1b5ff]"
                : ""
            }`}
          >
            <Icon className={`w-4 h-4 ${iconClass}`} />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}