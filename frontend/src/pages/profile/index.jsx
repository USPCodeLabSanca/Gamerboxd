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
import PageContainer from "../../components/ui/PageContainer";
import { Loading, ErrorState } from "../../components/ui/States";

function renderActiveTab(activeTab, user, setActiveTab) {
  switch (activeTab) {
    case "home":
      return (
        <div className="w-full flex flex-col gap-10">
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
  const { user_id } = useParams();
  return <ProfileContent key={user_id} userId={user_id}/>;
}

function ProfileContent({userId}) {
  const [activeTab, setActiveTab] = useState("home");
  const { data: user, isLoading, isError, error, refetch } = useGetUser(userId);
  if (isLoading) return <PageContainer><Loading>Carregando perfil...</Loading></PageContainer>;
  if (isError || !user) return <PageContainer><ErrorState onRetry={refetch}>{error ? getErrorMessage(error) : "Perfil indisponível."}</ErrorState></PageContainer>;
  return <PageContainer contentClassName="flex flex-col gap-6">
    <ProfileHeader user={user}/>
    <ProfileNavBar activeTab={activeTab} onTabChange={setActiveTab}/>
    <div className="min-w-0 w-full">{renderActiveTab(activeTab, user, setActiveTab)}</div>
  </PageContainer>;
}
