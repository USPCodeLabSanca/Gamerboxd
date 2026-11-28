import ProfileGameList from "../Components/ProfileGameList";
import FullGameList from "../Components/FullGameList";

export default function Completed({
    user,
    full = false,
    onViewAll
}) {

    const completedList = user.lists?.find(
        list => list.name === "Jogos Completados"
    );

    if (full) {
        return (
            <FullGameList
                list={completedList}
                title="Jogos Completados"
            />
        );
    }

    return (
        <ProfileGameList
            list={completedList}
            title="Jogos Completados"
            emptyMessage="Nenhum jogo completado registrado."
            onViewAll={onViewAll}
        />
    );
}