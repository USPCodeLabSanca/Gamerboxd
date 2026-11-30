import { Home, Calendar, TableProperties, Heart, Trophy } from "lucide-react";

const NAV_ITEMS = [
  { id: "home", label: "Home", icon: Home, iconClass: "" },
  { id: "diario", label: "Diário", icon: Calendar, iconClass: "" },
  { id: "listas", label: "Listas", icon: TableProperties, iconClass: "" },
  { id: "curtidos", label: "Curtidos", icon: Heart, iconClass: "text-red-500" },
  { id: "100%", label: "100%", icon: Trophy, iconClass: "text-yellow-500" },
];

export default function ProfileNavBar({ activeTab = "home", onTabChange }) {
  return (
    <nav
      aria-label="Seções do perfil"
      className="mb-8 flex w-full min-w-0 items-center justify-start gap-5 overflow-x-auto border-b border-white/20 pt-8 sm:justify-around sm:gap-2"
    >
      {NAV_ITEMS.map(({ id, label, icon: Icon, iconClass }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onTabChange?.(id)}
            className={`flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap border-b-2 pb-2 text-xs transition-colors sm:text-sm md:text-base ${
              isActive
                ? "border-purple-500 font-medium text-purple-400"
                : "border-transparent font-medium text-white hover:text-purple-400"
            }`}
          >
            <Icon
              aria-hidden="true"
              className={`h-4 w-4 shrink-0 ${iconClass}`}
            />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
