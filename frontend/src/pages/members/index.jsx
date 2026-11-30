import { getAvatarUrl } from "../../utils/profileImages";
import React from "react";
import { Link } from "react-router-dom";
import MemberCard from "../../components/MemberCard";
import { formatNumber } from "../../utils/formatters";
import { useNavigate } from "react-router-dom";
import { useGetUsers, useGetSuggestions } from "../../hooks/useUsers";
import { useMe } from "../../hooks/useAuth";
import { User } from "lucide-react";
import { getErrorMessage } from "../../api/errors";

export default function Members() {
  const { data: me } = useMe();

  return (
    <div className="min-h-screen bg-linear-to-b from-cinza to-black pt-24 md:pt-32 px-4 sm:px-6 md:px-10 lg:px-20">
      <h1 className="text-center text-xl md:text-3xl lg:text-6xl text-white font-bold mb-12 max-w-4xl mx-auto">
        Amantes de jogos, críticos e amigos:<br></br>Encontre os membros mais
        populares essa semana
      </h1>

      <div className="flex flex-col gap-12">
        <PopularMembers />
        {me?.user_id && <SuggestedMembers />}
        <MembersList />
      </div>
    </div>
  );
}

function PopularMembers() {
  const navigate = useNavigate();

  const { data, isLoading, isError, error } = useGetUsers({
    pageSize: 6,
    order: "!follower_count",
  });

  const popularMembers = data?.pages[0]?.content ?? [];

  const animatedLink =
    "text-white/80 text-lg hover:cursor-pointer relative inline-block z-10 overflow-hidden before:absolute before:inset-0 before:bg-roxo before:-z-10 before:scale-x-0 before:origin-left before:transition-transform before:duration-300 hover:before:scale-x-100 px-4 py-1 rounded-2xl";

  return (
    <section>
      <div className="border-b border-zinc-700 flex items-center justify-between pb-2">
        <p className="text-white text-xl font-bold">
          Membros mais populares essa semana
        </p>

        <button
          className={animatedLink}
          onClick={() => navigate("/members/all")}
        >
          Mostrar mais
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 md:gap-8 mt-8">
        {popularMembers.map((user) => (
          <Link
            to={`/profile/${user.user_id}`}
            key={user.user_id}
            className="flex flex-col items-center text-center hover:scale-105 transition-transform duration-300"
          >
            {getAvatarUrl(user.pfp) ? (
              <img
                src={getAvatarUrl(user.pfp)}
                alt={user.username}
                className="w-24 h-24 md:w-32 md:h-32 rounded-full object-cover border-4 border-zinc-700 shadow-lg"
              />
            ) : (
              <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-zinc-800 flex items-center justify-center border-4 border-zinc-700 shadow-lg">
                <User size={64} className="text-zinc-400" />
              </div>
            )}

            <h3 className="text-white font-semibold text-sm md:text-base mt-4">
              {user.username}
            </h3>

            <p className="text-zinc-400 text-sm flex flex-col">
              <span>{formatNumber(user.followers)} seguidores</span>
              <span>{formatNumber(user.reviews)} reviews </span>
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}

function SuggestedMembers() {
  const navigate = useNavigate();

  const { data, isLoading, isError, error, refetch } = useGetSuggestions({
    pageSize: 6,
    order: "!follower_count",
  });

  const suggestedMembers = data?.pages[0]?.content ?? [];

  const animatedLink =
    "text-white/80 text-lg hover:cursor-pointer relative inline-block z-10 overflow-hidden before:absolute before:inset-0 before:bg-roxo before:-z-10 before:scale-x-0 before:origin-left before:transition-transform before:duration-300 hover:before:scale-x-100 px-4 py-1 rounded-2xl";

  return (
    <section>
      <div className="border-b border-zinc-700 flex items-center justify-between pb-2">
        <p className="text-white text-xl font-bold">
          Membros sugeridos com base nos seus amigos
        </p>

        <button
          className={animatedLink}
          onClick={() => navigate("/members/all")}
        >
          Mostrar mais
        </button>
      </div>

      {isLoading ? (
        <div
          role="status"
          className="flex items-center justify-center gap-3 py-12"
        >
          <div className="w-6 h-6 rounded-full border-2 border-white/20 border-t-roxo animate-spin" />
          <p className="text-zinc-400">Carregando membros sugeridos...</p>
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center gap-4 py-12"
        >
          <p className="text-red-400 font-medium">
            Não foi possível carregar os membros sugeridos.
          </p>

          <p className="text-zinc-400 text-sm">{getErrorMessage(error)}</p>

          <button
            type="button"
            onClick={() => refetch()}
            className="btn-secondary"
          >
            Tentar novamente
          </button>
        </div>
      ) : suggestedMembers.length === 0 ? (
        <p className="text-zinc-400 text-lg mt-4">
          Nenhum membro sugerido no momento.
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 md:gap-8 mt-8">
          {suggestedMembers.map((user) => (
            <Link
              to={`/profile/${user.user_id}`}
              key={user.user_id}
              className="flex flex-col items-center text-center hover:scale-105 transition-transform duration-300"
            >
              {getAvatarUrl(user.pfp) ? (
                <img
                  src={getAvatarUrl(user.pfp)}
                  alt={user.username}
                  className="w-24 h-24 md:w-32 md:h-32 rounded-full object-cover border-4 border-zinc-700 shadow-lg"
                />
              ) : (
                <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-zinc-800 flex items-center justify-center border-4 border-zinc-700 shadow-lg">
                  <User size={64} className="text-zinc-400" />
                </div>
              )}

              <h3 className="text-white font-semibold text-sm md:text-base mt-4">
                {user.username}
              </h3>

              <p className="text-zinc-400 text-sm">
                <span>{formatNumber(user.liked)}</span> jogos
                {" • "}
                <span>{formatNumber(user.reviews)}</span> reviews
              </p>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

function MembersList() {
  const animatedLink =
    "text-white/80 text-lg hover:cursor-pointer relative inline-block z-10 overflow-hidden before:absolute before:inset-0 before:bg-roxo before:-z-10 before:scale-x-0 before:origin-left before:transition-transform before:duration-300 hover:before:scale-x-100 px-4 py-1 rounded-2xl";

  const navigate = useNavigate();
  const { data, isLoading, isError, error } = useGetUsers({
    pageSize: 10,
    order: "!review_count",
  });

  const members = data?.pages[0]?.content ?? [];

  return (
    <section className="mt-16">
      <div className="border-b border-zinc-700 flex items-center justify-between pb-2 mb-4">
        <p className="text-white text-xl font-bold">Todos os membros</p>

        <button
          className={animatedLink}
          onClick={() => navigate("/members/all")}
        >
          Mostrar mais
        </button>
      </div>

      <div className="flex flex-col">
        {members.slice(0, 8).map((user) => (
          <MemberCard key={user.user_id} user={user} />
        ))}
      </div>
    </section>
  );
}
