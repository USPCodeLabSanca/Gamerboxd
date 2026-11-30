import ProfileGameList from "../Components/ProfileGameList";
import FullGameList from "../Components/FullGameList";

export default function Favorites({
    user,
    full = false,
    onViewAll
}) {

    const favoriteList = user.lists?.find(
        list => list.name === "Jogos Favoritos"
    );

    if (full) {
        return (
            <FullGameList
                list={favoriteList}
                title="Jogos Favoritos"
            />
        );
    }

    return (
        <ProfileGameList
            list={favoriteList}
            title="Jogos Favoritos"
            emptyMessage="Nenhum jogo favorito registrado."
            onViewAll={onViewAll}
        />
    );
}