import { getAvatarUrl } from "../utils/profileImages";
import { Link } from "react-router-dom";
import { User, Users, MessageSquare, List } from "lucide-react";
import { formatNumber } from "../utils/formatters";

export default function MemberCard({ user }) {
  return (
    <div
      className="
      flex flex-col md:flex-row
      md:items-center md:justify-between
      gap-4 py-5 border-b border-zinc-800
      hover:bg-white/5 transition-colors
      px-2 rounded-md
    "
    >
      <Link
        to={`/profile/${user.user_id}`}
        className="group flex items-center gap-4 min-w-0"
      >
        <div
          className="
          w-12 h-12 shrink-0 rounded-full
          overflow-hidden bg-white/10
          flex items-center justify-center
          group-hover:ring-2 group-hover:ring-roxo
          transition-all
        "
        >
          {getAvatarUrl(user.pfp) ? (
            <img
              src={getAvatarUrl(user.pfp)}
              alt={user.username}
              className="w-full h-full object-cover"
            />
          ) : (
            <User size={24} className="text-zinc-400" />
          )}
        </div>

        <div className="min-w-0">
          <h4
            className="
            text-white font-medium truncate
            group-hover:text-roxo transition-colors
          "
          >
            {user.username}
          </h4>

          <p className="text-zinc-400 text-sm">
            {formatNumber(user.followers)} seguidores
          </p>
        </div>
      </Link>

      <div
        className="
        flex flex-wrap gap-4 md:gap-0
        text-zinc-400 text-sm
      "
      >
        <div className="w-auto md:w-24 flex items-center gap-2">
          <MessageSquare size={18} />
          <span>{formatNumber(user.reviews)}</span>
          <span className="md:hidden">reviews</span>
        </div>

        <div className="w-auto md:w-24 flex items-center gap-2">
          <List size={18} />
          <span>{formatNumber(user.lists)}</span>
          <span className="md:hidden">listas</span>
        </div>

        <div className="w-auto md:w-24 flex items-center gap-2">
          <Users size={18} />
          <span>{formatNumber(user.followers)}</span>
          <span className="md:hidden">seguidores</span>
        </div>
      </div>
    </div>
  );
}
