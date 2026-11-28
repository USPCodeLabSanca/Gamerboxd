import ProfileGameList from "../Components/ProfileGameList";

export default function Favorites({ user }) {

    const favoriteList = user.lists?.find(
        list => list.name === "Jogos Favoritos"
    );

    return (
        <ProfileGameList
            list={favoriteList}
            title="Jogos Favoritos"
            emptyMessage="Nenhum jogo favorito registrado."
        />
    );
}