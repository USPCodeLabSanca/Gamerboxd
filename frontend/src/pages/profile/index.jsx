import { useState } from "react";
import ProfileHeader from "./Sections/ProfileHeader";
import ProfileNavBar from "./Sections/ProfileNavBar";
import Favorites from "./Sections/Favorites";
import Completed from "./Sections/Completed";
import RecentReviews from "./Sections/RecentReviews";
import Diary from "./Sections/Diary";
import UserLists from "./Sections/UserLists";
import { useGetUser } from "../../hooks/useUsers";
import { useParams } from "react-router-dom";
import { getErrorMessage } from "../../api/errors";

function renderActiveTab(activeTab, user, setActiveTab) {
  switch (activeTab) {
    case "home":
      return (
        <div className="flex w-full min-w-0 flex-col gap-10">
          <Favorites user={user} onViewAll={() => setActiveTab("curtidos")} />
          <Completed user={user} onViewAll={() => setActiveTab("100%")} />
          <RecentReviews user={user} onViewAll={() => setActiveTab("diario")} />
        </div>
      );
    case "diario":
      return <Diary user={user} />;
    case "listas":
      return <UserLists user={user} />;
    case "curtidos":
      return <Favorites user={user} full />;
    case "100%":
      return <Completed user={user} full />;
    default:
      return null;
  }
}

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState("home");
  const { user_id } = useParams();
  const { data: user, isLoading, isError, error } = useGetUser(user_id);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-linear-to-b from-cinza to-black px-4 font-semibold text-white">
        <div
          role="status"
          className="rounded-lg bg-roxo p-6 text-center shadow-lg"
        >
          <p>Carregando...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-linear-to-b from-cinza to-black px-4 font-semibold text-white">
        <div
          role="alert"
          className="min-w-0 rounded-lg bg-red-500 p-6 text-center shadow-lg [overflow-wrap:anywhere]"
        >
          <p>{getErrorMessage(error)}</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="flex min-h-screen min-w-0 flex-col bg-linear-to-b from-cinza to-black font-sans text-white">
      <main className="flex w-full min-w-0 flex-1 flex-col items-center pt-20 pb-16">
        <section className="w-full min-w-0 max-w-7xl px-3 sm:px-6">
          <ProfileHeader key={user_id} user={user} />
        </section>
        <section className="w-full min-w-0 max-w-6xl px-3 sm:px-6">
          <ProfileNavBar activeTab={activeTab} onTabChange={setActiveTab} />
        </section>
        <div className="flex w-full min-w-0 max-w-6xl flex-col items-center gap-10 px-3 sm:px-6">
          {renderActiveTab(activeTab, user, setActiveTab)}
        </div>
      </main>
    </div>
  );
}
