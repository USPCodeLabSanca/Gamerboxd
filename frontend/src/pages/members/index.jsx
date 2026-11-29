import { Link } from "react-router-dom";
import MemberCard from "../../components/MemberCard";
import PageContainer from "../../components/ui/PageContainer";
import { Loading, EmptyState, ErrorState } from "../../components/ui/States";
import { formatNumber } from "../../utils/formatters";
import { useNavigate } from "react-router-dom";
import { useGetUsers, useGetSuggestions } from "../../hooks/useUsers";
import { useMe } from "../../hooks/useAuth";
import { User } from "lucide-react";

export default function Members() {

  const { data: me } = useMe();

  return (
    <PageContainer>
      <header className="mb-8"><h1 className="page-title">Membros</h1><p className="mt-2 text-sm text-zinc-400">Encontre jogadores, críticos e amigos.</p></header>

      <div className="flex flex-col gap-12">
        <PopularMembers />
        { me?.user_id && <SuggestedMembers />}
        <MembersList />
      </div>
    </PageContainer>
  );
}

function PopularMembers() {
  const navigate = useNavigate()

  const {data, isLoading, isError, error} = useGetUsers({
    pageSize: 6,
    order: "!follower_count",
  });

  const popularMembers = data?.pages[0]?.content ?? [];

  const animatedLink =
    "btn-secondary";

  return (
    <section>
      <div className="border-b border-white/10 flex flex-wrap gap-3 items-center justify-between pb-3">
        <p className="section-title">
          Membros populares
        </p>

        <button className={animatedLink} onClick={() => navigate("/members/all")}>
          Mostrar mais
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mt-5">
        {isLoading ? <div className="col-span-full"><Loading /></div> : isError ? <div className="col-span-full"><ErrorState>{error?.message}</ErrorState></div> : !popularMembers.length ? <div className="col-span-full"><EmptyState title="Nenhum membro encontrado"/></div> : popularMembers.map((user) => (
          <Link
            to = {`/profile/${user.user_id}`}
            key={user.user_id}
            className="flex flex-col items-center text-center hover:scale-105 transition-transform duration-300"
          >
            {user.pfp ? (
              <img
              src={user.pfp}
              alt={user.username}
              className="w-20 h-20 md:w-24 md:h-24 rounded-full object-cover border-4 border-zinc-700 shadow-lg"
            />
            ) : (
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-zinc-800 flex items-center justify-center border-4 border-zinc-700 shadow-lg">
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

  const { data, isLoading, isError, error } = useGetSuggestions({
    pageSize: 6,
    order: "!follower_count",
  });

  const suggestedMembers = data?.pages[0]?.content ?? [];

  const animatedLink =
    "btn-secondary";


  return (
    <section>
      <div className="border-b border-white/10 flex flex-wrap gap-3 items-center justify-between pb-3">
        <p className="section-title">
          Membros sugeridos
        </p>

        <button className={animatedLink} onClick={() => navigate("/members/all")}>
          Mostrar mais
        </button>
      </div>

      {isLoading ? <Loading /> : isError ? <ErrorState>{error?.message}</ErrorState> : suggestedMembers.length === 0 ? (
        <p className="text-zinc-400 text-lg mt-4">
          Nenhum membro sugerido no momento.
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mt-5">
        {suggestedMembers.map((user) => (
          <Link
            to={`/profile/${user.user_id}`}
            key={user.user_id}
            className="flex flex-col items-center text-center hover:scale-105 transition-transform duration-300"
          >
            {user.pfp ? (
              <img
              src={user.pfp}
              alt={user.username}
              className="w-20 h-20 md:w-24 md:h-24 rounded-full object-cover border-4 border-zinc-700 shadow-lg"
            />
            ) : (
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-zinc-800 flex items-center justify-center border-4 border-zinc-700 shadow-lg">
                <User size={64} className="text-zinc-400" />
              </div>
            )}
            

            <h3 className="text-white font-semibold text-sm md:text-base mt-4">
              {user.username}
            </h3>

            <p className="text-zinc-400 text-sm">
              <span>{formatNumber(user.liked)}</span> jogos • <span>{formatNumber(user.reviews)}</span> reviews
            </p>
          </Link>
        ))}
      </div>  
      )}
    </section>
  )
}


function MembersList() {
  const animatedLink =
    "btn-secondary";

  const navigate = useNavigate();
  const { data, isLoading, isError, error } = useGetUsers({
    pageSize: 10,
    order: "!review_count"
  });

  const members = data?.pages[0]?.content ?? [];

  return (
    <section className="">
      <div className="border-b border-white/10 flex flex-wrap gap-3 items-center justify-between pb-3 mb-4">
        <p className="section-title">
          Todos os membros
        </p>

        <button className={animatedLink} onClick={() => navigate("/members/all")}>
          Mostrar mais
        </button>
      </div>

      <div className="flex flex-col">
        {isLoading ? <Loading/> : isError ? <ErrorState>{error?.message}</ErrorState> : !members.length ? <EmptyState title="Nenhum membro encontrado"/> : members.slice(0, 8).map((user) => (
          <MemberCard
            key={user.user_id}
            user={user}
          />
        ))}
      </div>
    </section>
  );
}
